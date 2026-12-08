
import React, { useState } from 'react';
import ScheduleForm from './components/ScheduleForm';
import ScheduleTable from './components/ScheduleTable';
import {
  addScheduleRow,
  createSchedule,
  errorMessage,
  saveSchedule
} from './services/scheduleApi';

const today = () => new Date().toLocaleDateString('en-CA');

const emptyForm = () => ({
  principalOutstanding: '',
  fromDate: today(),
  toDate: '',
  principalPayment: '0',
  rate: '',
  dayBasis: '365'
});

export default function App() {
  const [form, setForm] = useState(emptyForm());
  const [schedule, setSchedule] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');
  const [fieldErrors, setFieldErrors] = useState({});

  const firstRow = !schedule || schedule.rows.length === 0;
  const finished = Boolean(schedule?.saved);

  const zeroBalance =
    Number(schedule?.closingBalance || 0) === 0 &&
    (schedule?.rows?.length || 0) > 0;

  const showMessage = (text, type = 'error') => {
    setMessage(text);
    setMessageType(type);
  };

  // Validate individual fields on blur
  const validateField = (field, value = form[field]) => {

    const labels = {
      principalOutstanding: 'Principal Outstanding',
      fromDate: 'From Date',
      toDate: 'To Date',
      principalPayment: 'Principal Payment',
      rate: 'Rate',
      dayBasis: 'Day Basis'
    };

    // These fields are automatically populated for subsequent rows
    if (!firstRow &&
        (field === 'principalOutstanding' || field === 'fromDate')) {
      return '';
    }

    if (value === '' || value === null || value === undefined) {
      return `${labels[field]} is mandatory.`;
    }

    if (['principalOutstanding', 'principalPayment'].includes(field) &&
        (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(Number(value)))) {
      return `${labels[field]} must be a valid amount.`;
    }

    const principal = firstRow
      ? Number(form.principalOutstanding)
      : Number(schedule?.closingBalance || 0);

    const fromDate = firstRow
      ? form.fromDate
      : schedule?.rows[schedule.rows.length - 1]?.toDate;

    switch (field) {

      case 'principalOutstanding':
        if (Number(value) <= 0) {
          return 'Principal Outstanding must be greater than 0.';
        }
        break;

      case 'fromDate':
        if (value < today()) {
          return 'From Date must be today or later.';
        }
        break;

      case 'toDate':
        if (fromDate && value <= fromDate) {
          return 'To Date must be later than From Date.';
        }
        break;

      case 'principalPayment':
        if (Number(value) < 0) {
          return 'Principal Payment must be 0 or more.';
        }

        if (Number(value) > principal) {
          return 'Principal Payment cannot exceed Principal Outstanding.';
        }
        break;

      case 'rate':
        if (Number(value) < 0 || Number(value) > 100) {
          return 'Rate must be between 0 and 100.';
        }
        break;

      case 'dayBasis':
        if (!['360', '365'].includes(String(value))) {
          return 'Day Basis must be 360 or 365.';
        }
        break;

      default:
        break;
    }

    return '';
  };

  // Called when user exits an input field
  const handleFieldBlur = (field) => {
    const error = validateField(field);

    setFieldErrors(prev => ({
      ...prev,
      [field]: error
    }));
  };

  // Validate all fields before generating schedule
  const validate = () => {

    const fields = firstRow
      ? [
          'principalOutstanding',
          'fromDate',
          'toDate',
          'principalPayment',
          'rate',
          'dayBasis'
        ]
      : [
          'toDate',
          'principalPayment',
          'rate',
          'dayBasis'
        ];

    const errors = {};

    fields.forEach(field => {
      errors[field] = validateField(field);
    });

    setFieldErrors(errors);

    return Object.values(errors).find(error => error !== '') || '';
  };

  // Generate repayment schedule row
  const generate = async () => {

    setMessage('');

    const validation = validate();

    if (validation) {
      showMessage(validation);
      return;
    }

    setBusy(true);

    try {

      let current = schedule;

      // Create schedule only for first row
      if (!current) {
        const created = await createSchedule();
        current = created.data;
      }

      const payload = {
        principalOutstanding: firstRow
          ? Number(form.principalOutstanding)
          : null,

        fromDate: firstRow ? form.fromDate : null,

        toDate: form.toDate,

        principalPayment: Number(form.principalPayment),

        rate: Number(form.rate),

        dayBasis: Number(form.dayBasis)
      };

      const result = await addScheduleRow(
        current.scheduleId,
        payload
      );

      setSchedule(result.data);
      setFieldErrors({});

      // Prefill next row
      const last =
        result.data.rows[result.data.rows.length - 1];

      setForm({
        principalOutstanding: String(last.balance),
        fromDate: last.toDate,
        toDate: '',
        principalPayment: '0',
        rate: String(last.rate),
        dayBasis: String(form.dayBasis)
      });

      showMessage(
        'Repayment schedule row generated successfully.',
        'success'
      );

    } catch (error) {

      showMessage(errorMessage(error));

    } finally {
      setBusy(false);
    }
  };

  // Save schedule
  const save = async () => {

    if (!schedule || !schedule.rows.length) {
      showMessage(
        'Generate at least one schedule row before saving.'
      );
      return;
    }

    setBusy(true);

    try {

      const result = await saveSchedule(schedule.scheduleId);

      setSchedule(result.data);

      showMessage(
        'Schedule saved successfully.',
        'success'
      );

    } catch (error) {

      showMessage(errorMessage(error));

    } finally {
      setBusy(false);
    }
  };

  // Reset
  const reset = () => {
    setSchedule(null);
    setForm(emptyForm());
    setMessage('');
    setFieldErrors({});
  };

  return (
    <main className="app-shell">

      <header className="topbar">
        <div className="brand-mark">RS</div>

        <div>
          <strong>Repayment Schedule</strong>
          <span>Financial Operations Utility</span>
        </div>

        <div className="topbar-right">
          <span className="status-dot" />
          Schedule Generation
        </div>
      </header>

      <div className="page">

        <div className="page-title">
          <div>
            <div className="breadcrumb">
              WORKSPACE / LOAN OPERATIONS / SCHEDULE
            </div>

            <h1>Repayment Schedule Generation</h1>

            <p>
              Create and manage repayment periods with
              automatically calculated profit and balances.
            </p>
          </div>

          <span className={`state-pill ${finished ? 'saved' : ''}`}>
            {finished ? 'Saved' : 'Draft'}
          </span>
        </div>

        {message && (
          <div className={`alert ${messageType}`} role="alert">
            {message}
          </div>
        )}

        <ScheduleForm
          form={form}
          setForm={setForm}
          onGenerate={generate}
          disabled={finished || zeroBalance}
          busy={busy}
          firstRow={firstRow}
          errors={fieldErrors}
          onFieldBlur={handleFieldBlur}
        />

        <ScheduleTable schedule={schedule} />

        <div className="bottom-actions">

          <div className="helper-text">
            {zeroBalance
              ? 'The outstanding balance is zero. No further periods can be added.'
              : finished
                ? 'This schedule has been saved and is now read-only.'
                : 'You can add multiple repayment periods until the outstanding balance reaches zero.'}
          </div>

          <div className="action-group">

            <button
              className="secondary-button"
              onClick={reset}
              disabled={busy}
            >
              New Schedule
            </button>

            <button
              className="primary-button"
              onClick={save}
              disabled={
                !schedule?.rows?.length || finished || busy
              }
            >
              {busy ? 'Please wait…' : 'Save Schedule'}
            </button>

          </div>
        </div>

        <footer>
          Repayment Schedule Utility
          <span>•</span>
          React + Spring Boot
        </footer>

      </div>
    </main>
  );
}
