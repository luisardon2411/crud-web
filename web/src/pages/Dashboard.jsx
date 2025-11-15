// src/pages/Dashboard.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard(){
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#0f172a] text-slate-100">
      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-400 mb-6">Bienvenido/a a Healthy Nutrition Metter</p>

        {/* Atajos */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card title="Registrar medición" to="/Usuario/usuario/registrar" />
          <Card title="Ver pacientes" to="/Usuario/usuario/listar" />
          <Card title="Reportes" to="/reportes" />
        </div>

        {/* Placeholder métricas (opcional) */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Kpi label="Pacientes activos" value="—" />
          <Kpi label="Mediciones hoy" value="—" />
          <Kpi label="Alertas" value="—" />
          <Kpi label="Metas cumplidas" value="—" />
        </div>
      </main>
    </div>
  );
}

function Card({ title, to }){
  return (
    <Link
      to={to}
      className="rounded-xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition"
    >
      <h3 className="font-medium">{title}</h3>
      <p className="text-sm text-slate-400 mt-1">Ir</p>
    </Link>
  );
}

function Kpi({ label, value }){
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value}</p>
    </div>
  );
}
