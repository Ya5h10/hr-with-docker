import { create } from 'zustand';
import { Candidate } from '@/types';

interface CandidateStore {
  candidates: Candidate[];
  selectedCandidate: Candidate | null;
  setCandidates: (candidates: Candidate[]) => void;
  addCandidate: (candidate: Candidate) => void;
  updateCandidate: (candidate: Candidate) => void;
  updateCandidateStage: (candidateId: string, newStage: string) => void;
  updateCandidateScore: (candidateId: string, layer: string, score: number) => void;
  setSelectedCandidate: (candidate: Candidate | null) => void;
  removeCandidate: (candidateId: string) => void;
}

export const useCandidateStore = create<CandidateStore>((set) => ({
  candidates: [],
  selectedCandidate: null,

  setCandidates: (candidates) => {
    set({ candidates });
  },

  addCandidate: (candidate) => {
    set((state) => ({
      candidates: [candidate, ...state.candidates],
    }));
  },

  updateCandidate: (candidate) => {
    set((state) => ({
      candidates: state.candidates.map((c) =>
        c.id === candidate.id ? candidate : c
      ),
    }));
  },

  updateCandidateStage: (candidateId, newStage) => {
    set((state) => ({
      candidates: state.candidates.map((c) =>
        c.id === candidateId ? { ...c, stage: newStage } : c
      ),
    }));
  },

  updateCandidateScore: (candidateId, _layer, score) => {
    set((state) => ({
      candidates: state.candidates.map((c) =>
        c.id === candidateId ? { ...c, match_score: score } : c
      ),
    }));
  },

  setSelectedCandidate: (candidate) => {
    set({ selectedCandidate: candidate });
  },

  removeCandidate: (candidateId) => {
    set((state) => ({
      candidates: state.candidates.filter((c) => c.id !== candidateId),
    }));
  },
}));

