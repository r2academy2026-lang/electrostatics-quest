import React from 'react';
import { CURRICULUM_MODULES } from '../../data/curriculum';
import { ModuleId } from '../../types/electrostatics';
import { ElectroscopeSim } from './ElectroscopeSim';
import { CoulombSandboxSim } from './CoulombSandboxSim';
import { ElectricFieldSim } from './ElectricFieldSim';
import { PotentialContourSim } from './PotentialContourSim';
import { GaussFluxSim } from './GaussFluxSim';
import { CapacitorBenchSim } from './CapacitorBenchSim';

interface SimulationHubProps {
  activeModuleId: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  onOpenLesson: (id: ModuleId) => void;
}

export const SimulationRenderer: React.FC<{ moduleId: ModuleId }> = ({ moduleId }) => {
  switch (moduleId) {
    case 'charge-basics':
      return <ElectroscopeSim />;
    case 'coulombs-law':
      return <CoulombSandboxSim />;
    case 'electric-field':
      return <ElectricFieldSim />;
    case 'electric-potential':
      return <PotentialContourSim />;
    case 'gauss-law':
      return <GaussFluxSim />;
    case 'capacitors':
      return <CapacitorBenchSim />;
  }
};

export const SimulationHub: React.FC<SimulationHubProps> = ({
  activeModuleId,
  onSelectModule,
  onOpenLesson,
}) => {
  const activeModule = CURRICULUM_MODULES.find((m) => m.id === activeModuleId) ?? CURRICULUM_MODULES[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 mb-1">Interactive Physics Laboratories</p>
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
            {activeModule.simulationTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{activeModule.simulationDescription}</p>
        </div>
        <button
          onClick={() => onOpenLesson(activeModule.id)}
          className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          Read Module {activeModule.order} Lesson
        </button>
      </div>

      {/* Lab Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
        {CURRICULUM_MODULES.map((m) => {
          const isActive = m.id === activeModule.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectModule(m.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              0{m.order}. {m.title}
            </button>
          );
        })}
      </div>

      {/* Active Simulation */}
      <SimulationRenderer moduleId={activeModule.id} />
    </section>
  );
};
