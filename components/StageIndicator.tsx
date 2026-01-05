import React from 'react';
import { StageId } from '../types';

interface Props {
  currentStage: StageId;
}

const stages = [
  { id: StageId.Stage1_Waveform, label: '1' },
  { id: StageId.Stage2_Questions, label: '2' },
  { id: StageId.Stage3_Circuit, label: '3' },
  { id: StageId.Stage4_Measurements, label: '4' },
];

export const StageIndicator: React.FC<Props> = ({ currentStage }) => {
  const getIndex = (id: StageId) => stages.findIndex(s => s.id === id);
  const currentIndex = getIndex(currentStage);

  if (currentStage === StageId.Intro || currentStage === StageId.Completed) return null;

  return (
    <div className="flex justify-center items-center space-x-4 py-4 bg-white shadow-sm mb-4">
      {stages.map((stage, idx) => {
        const isActive = idx === currentIndex;
        const isPast = idx < currentIndex;
        
        return (
          <div key={stage.id} className="flex items-center">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300
              ${isActive ? 'bg-indigo-600 text-white ring-4 ring-indigo-200' : 
                isPast ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'}
            `}>
              {stage.label}
            </div>
            {idx < stages.length - 1 && (
              <div className={`h-1 w-8 mx-2 ${isPast ? 'bg-green-500' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};