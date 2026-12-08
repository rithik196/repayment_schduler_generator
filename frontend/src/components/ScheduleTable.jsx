import React from 'react';
import { formatMoney as money } from '../amountFormat';

const date = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-GB') : '—';

export default function ScheduleTable({ schedule }) {
  const rows = schedule?.rows || [];
  return (
    <section className="panel">
      <div className="section-heading">
        <div><h2>Repayment Schedule</h2></div>
        <span className="row-count">{rows.length} {rows.length === 1 ? 'period' : 'periods'}</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>S.No.</th><th>Principal Outstanding</th><th>From Date</th><th>To Date</th>
            <th>Days</th><th>Principal Payment</th><th>Rate</th><th>Profit Amount</th><th>Balance</th><th>Total Due</th>
          </tr></thead>
          <tbody>
            {rows.length === 0 ? <tr><td colSpan="10" className="empty">No schedule generated yet. Enter the parameters above and generate your first row.</td></tr> :
              rows.map(row => <tr key={row.serialNumber}>
                <td>{row.serialNumber}</td><td className="numeric">{money(row.principalOutstanding)}</td>
                <td>{date(row.fromDate)}</td><td>{date(row.toDate)}</td><td className="numeric">{row.days}</td>
                <td className="numeric">{money(row.principalPayment)}</td><td className="numeric">{Number(row.rate).toFixed(2)}%</td>
                <td className="numeric">{money(row.profitAmount)}</td><td className="numeric">{money(row.balance)}</td>
                <td className="numeric">{money(row.totalDue)}</td>
              </tr>)
            }
          </tbody>
          {rows.length > 0 && <tfoot><tr>
            <td colSpan="5">TOTAL</td><td className="numeric">{money(schedule.totalPrincipalPayment)}</td>
            <td>—</td><td className="numeric">{money(schedule.totalProfit)}</td>
            <td className="numeric">{money(schedule.closingBalance)}</td><td className="numeric">{money(schedule.totalDue)}</td>
          </tr></tfoot>}
        </table>
      </div>
      {rows.length > 0 && <div className="summary-grid">
        <div><span>Total Principal Payment</span><strong>{money(schedule.totalPrincipalPayment)}</strong></div>
        <div><span>Total Profit</span><strong>{money(schedule.totalProfit)}</strong></div>
        <div><span>Total Due</span><strong>{money(schedule.totalDue)}</strong></div>
        <div><span>Closing Balance</span><strong>{money(schedule.closingBalance)}</strong></div>
      </div>}
    </section>
  );
}
