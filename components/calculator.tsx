"use client";
import { useState } from "react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
const inputs = [
  ["Employees", 10, 1, 100000, 1],
  ["Monthly cloud spend per employee ($)", 100, 0, 100000, 0.01],
  ["Workstation purchase ($)", 9000, 0, 10000000, 0.01],
  ["Annual software license ($)", 1800, 0, 10000000, 0.01],
  ["Monthly electricity ($)", 40, 0, 100000, 0.01],
  ["Annual maintenance ($)", 600, 0, 1000000, 0.01],
  ["Evaluation period (years)", 3, 1, 30, 1],
] as const;
const currency = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export function Calculator() {
  const [values, setValues] = useState(inputs.map((v) => String(v[1])));
  const valid = values.every(
    (v, i) =>
      v.trim() !== "" &&
      Number(v) >= inputs[i][2] &&
      Number(v) <= inputs[i][3] &&
      (inputs[i][4] !== 1 || Number.isInteger(Number(v))),
  );
  const [staff, spend, price, license, power, maint, years] =
    values.map(Number);
  const cloud = staff * spend * 12,
    annual = license + power * 12 + maint,
    diff = cloud * years - (price + annual * years),
    breakeven =
      price === 0 && cloud >= annual
        ? "Immediate"
        : cloud > annual
          ? Math.ceil((price / (cloud - annual)) * 12) + " months"
          : "No break-even";
  const data = Array.from({ length: valid ? years : 0 }, (_, i) => ({
    year: "Y" + (i + 1),
    Cloud: cloud * (i + 1),
    "Private AI": price + annual * (i + 1),
  }));
  return (
    <div className="calc">
      <div>
        <h3>Planning assumptions</h3>
        <p>Edit the sample values for your business. All amounts are in USD.</p>
        <div className="fields">
          {inputs.map(([label, _, min, max, step], i) => (
            <label key={label}>
              {label}
              <input
                type="number"
                required
                min={min}
                max={max}
                step={step}
                value={values[i]}
                onChange={(e) =>
                  setValues(
                    values.map((v, k) => (k === i ? e.target.value : v)),
                  )
                }
              />
            </label>
          ))}
        </div>
      </div>
      <div className="calcResult">
        <span className="eyebrow">Ownership estimate</span>
        {valid ? (
          <>
            <h3>{years}-year comparison</h3>
            <div className="metricCards">
              {[
                ["Estimated cloud cost", currency(cloud * years)],
                ["Private AI ownership", currency(price + annual * years)],
                [
                  diff >= 0
                    ? "Potential savings"
                    : "Additional private AI cost",
                  currency(Math.abs(diff)),
                ],
                ["Estimated break-even", breakeven],
              ].map(([l, v]) => (
                <div key={l}>
                  <small>{l}</small>
                  <b>{v}</b>
                </div>
              ))}
            </div>
            <div className="chartBox">
              <ResponsiveContainer width="100%" height={205}>
                <BarChart data={data}>
                  <CartesianGrid vertical={false} stroke="#deded9" />
                  <XAxis dataKey="year" tick={{ fill: "#555552" }} />
                  <YAxis
                    tickFormatter={(v) => "$" + Math.round(v / 1000) + "k"}
                    tick={{ fill: "#555552" }}
                  />
                  <Tooltip
                    formatter={(v) => currency(Number(v))}
                    contentStyle={{
                      background: "#fff",
                      borderColor: "#ccc",
                    }}
                  />
                  <Bar
                    dataKey="Cloud"
                    fill="#888883"
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="Private AI"
                    fill="#242424"
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <small className="legend">
              ● Cloud <span>● Private AI</span>
            </small>
            <p className="fine">
              Assumes constant usage and operating costs. Excludes taxes,
              financing, upgrades and residual value. Actual costs vary.
            </p>
          </>
        ) : (
          <p role="status">
            Enter values within the displayed fields’ limits. Employees and
            years must be positive whole numbers. The evaluation period is 1–30
            years.
          </p>
        )}
      </div>
    </div>
  );
}
