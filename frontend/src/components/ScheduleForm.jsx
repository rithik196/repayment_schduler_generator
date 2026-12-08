
import React from 'react';
import { formatAmountInput, parseAmountInput } from '../amountFormat';

export default function ScheduleForm({
  form,
  setForm,
  onGenerate,
  disabled,
  busy,
  firstRow,
  errors = {},
  onFieldBlur
}) {

  const update = (event) => {
    const { name, value } = event.target;

    setForm(current => ({
      ...current,
      [name]: value
    }));
  };

  const updateAmount = (event) => {
    const input = event.target;
    const raw = parseAmountInput(input.value);
    if (raw === null) {
      input.value = formatAmountInput(form[input.name]);
      return;
    }

    const cursorDigits = input.value.slice(0, input.selectionStart).replace(/,/g, '').length;
    const formatted = formatAmountInput(raw);
    let cursor = 0;
    let seen = 0;
    while (cursor < formatted.length && seen < cursorDigits) {
      if (formatted[cursor] !== ',') seen++;
      cursor++;
    }
    input.value = formatted;
    input.setSelectionRange(cursor, cursor);
    setForm(current => ({ ...current, [input.name]: raw }));
  };

  const skipAmountSeparator = (event) => {
    const input = event.currentTarget;
    const { selectionStart, selectionEnd, value } = input;
    if (selectionStart !== selectionEnd) return;
    if (event.key === 'Backspace' && value[selectionStart - 1] === ',') {
      input.setSelectionRange(selectionStart - 2, selectionStart);
    } else if (event.key === 'Delete' && value[selectionStart] === ',') {
      input.setSelectionRange(selectionStart, selectionStart + 2);
    }
  };

  const fieldProps = (name) => ({
    onBlur: () => onFieldBlur?.(name),
    'aria-invalid': Boolean(errors[name])
  });

  return (
    <section className="panel">

      <div className="section-heading">
        <div>
          <h2>Parameters</h2>
        </div>

        <span className="required-note">
          * Mandatory fields
        </span>
      </div>

      <div className="form-grid">

        <label>
          Principal Outstanding *

          <input
            {...fieldProps('principalOutstanding')}
            className={errors.principalOutstanding ? 'invalid' : ''}
            name="principalOutstanding"
            type="text"
            inputMode="decimal"
            value={formatAmountInput(form.principalOutstanding)}
            onChange={updateAmount}
            onKeyDown={skipAmountSeparator}
            placeholder="Enter principal"
            disabled={!firstRow}
          />

          {errors.principalOutstanding && (
            <small className="field-error">
              {errors.principalOutstanding}
            </small>
          )}
        </label>

        <label>
          From Date *

          <input
            {...fieldProps('fromDate')}
            className={errors.fromDate ? 'invalid' : ''}
            name="fromDate"
            type="date"
            value={form.fromDate}
            onChange={update}
            disabled={!firstRow}
          />

          {errors.fromDate && (
            <small className="field-error">
              {errors.fromDate}
            </small>
          )}
        </label>

        <label>
          To Date (Due Date) *

          <input
            {...fieldProps('toDate')}
            className={errors.toDate ? 'invalid' : ''}
            name="toDate"
            type="date"
            value={form.toDate}
            onChange={update}
          />

          {errors.toDate && (
            <small className="field-error">
              {errors.toDate}
            </small>
          )}
        </label>

        <label>
          Principal Payment *

          <input
            {...fieldProps('principalPayment')}
            className={errors.principalPayment ? 'invalid' : ''}
            name="principalPayment"
            type="text"
            inputMode="decimal"
            value={formatAmountInput(form.principalPayment)}
            onChange={updateAmount}
            onKeyDown={skipAmountSeparator}
            placeholder="0.00"
          />

          {errors.principalPayment && (
            <small className="field-error">
              {errors.principalPayment}
            </small>
          )}
        </label>

        <label>
          Applicable Rate (% p.a.) *

          <input
            {...fieldProps('rate')}
            className={errors.rate ? 'invalid' : ''}
            name="rate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={form.rate}
            onChange={update}
            placeholder="0.00"
          />

          {errors.rate && (
            <small className="field-error">
              {errors.rate}
            </small>
          )}
        </label>

        <label>
          Day Basis *

          <select
            {...fieldProps('dayBasis')}
            className={errors.dayBasis ? 'invalid' : ''}
            name="dayBasis"
            value={form.dayBasis}
            onChange={update}
          >
            <option value="365">365</option>
            <option value="360">360</option>
          </select>

          {errors.dayBasis && (
            <small className="field-error">
              {errors.dayBasis}
            </small>
          )}
        </label>

      </div>

      <div className="form-footer">

        <span className="helper-text">
          Profit is calculated on the opening principal outstanding.
        </span>

        <button
          className="primary-button"
          onClick={onGenerate}
          disabled={disabled || busy}
        >
          {busy ? 'Calculating…' : '＋ Generate Schedule'}
        </button>

      </div>

    </section>
  );
}
