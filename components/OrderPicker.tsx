"use client";
import { countries, skills } from "../lib/catalog";
import { actions, stages, type Order } from "../lib/demo";
import { useLang } from "./Lang";
export default function OrderPicker({ orders, value }: { orders: Order[]; value?: string }) {
  const { t, ar } = useLang();
  return <label className="field">{ar ? "الطلب التجريبي" : "Sample order"}<select value={value ?? ""} onChange={e => actions.select(e.target.value)}>
    {orders.map(o => <option key={o.id} value={o.id}>{`${o.id} · ${t(countries[o.country])} · ${t(skills[o.skill])} · ${t(stages[o.stage].name)}`}</option>)}
  </select></label>;
}
