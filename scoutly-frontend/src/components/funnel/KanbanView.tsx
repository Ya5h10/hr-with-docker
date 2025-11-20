import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Candidate } from '@/types';
import { CandidateCard } from './CandidateCard';
import { useAuth } from '@/hooks/useAuth';
import { Permission } from '@/types/permissions';

interface KanbanViewProps {
  candidates: Candidate[];
  onStageChange: (candidateId: string, newStage: string) => void;
}

// Define pipeline stages
const stages = [
  { id: 'new', label: 'New', color: 'bg-gray-100 dark:bg-gray-800' },
  { id: 'screening', label: 'Screening', color: 'bg-blue-100 dark:bg-blue-900/20' },
  { id: 'interview', label: 'Interview', color: 'bg-purple-100 dark:bg-purple-900/20' },
  { id: 'technical', label: 'Technical', color: 'bg-orange-100 dark:bg-orange-900/20' },
  { id: 'offer', label: 'Offer', color: 'bg-success-100 dark:bg-success-900/20' },
  { id: 'hired', label: 'Hired', color: 'bg-success-100 dark:bg-success-900/20' },
  { id: 'rejected', label: 'Rejected', color: 'bg-danger-100 dark:bg-danger-900/20' },
];

export const KanbanView: React.FC<KanbanViewProps> = ({ candidates, onStageChange }) => {
  const { can } = useAuth();
  const canUpdateStage = can(Permission.CANDIDATE_STAGE_UPDATE);

  // Group candidates by stage
  const candidatesByStage = stages.reduce((acc, stage) => {
    acc[stage.id] = candidates.filter((c) => c.stage === stage.id);
    return acc;
  }, {} as Record<string, Candidate[]>);

  const handleDragEnd = (result: DropResult) => {
    if (!canUpdateStage) return;
    
    const { destination, source, draggableId } = result;

    // Dropped outside the list
    if (!destination) return;

    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Move to different stage
    if (destination.droppableId !== source.droppableId) {
      onStageChange(draggableId, destination.droppableId);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const stageCandidates = candidatesByStage[stage.id] || [];
          
          return (
            <div key={stage.id} className="flex-shrink-0 w-80">
              {/* Column Header */}
              <div className={`${stage.color} rounded-t-lg p-4 border-b`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{stage.label}</h3>
                  <span className="px-2 py-1 bg-white dark:bg-gray-900 rounded-full text-xs font-medium">
                    {stageCandidates.length}
                  </span>
                </div>
              </div>

              {/* Droppable Area */}
              <Droppable droppableId={stage.id} isDropDisabled={!canUpdateStage}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[500px] p-2 bg-accent/30 rounded-b-lg border border-t-0 ${
                      snapshot.isDraggingOver ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      {stageCandidates.map((candidate, index) => (
                        <Draggable
                          key={candidate.id}
                          draggableId={candidate.id}
                          index={index}
                          isDragDisabled={!canUpdateStage}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={snapshot.isDragging ? 'opacity-50' : ''}
                            >
                              <CandidateCard candidate={candidate} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>

                    {/* Empty State */}
                    {stageCandidates.length === 0 && (
                      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                        No candidates in this stage
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};

