export interface Team {
  id: string;
  name: string;
  color: string;
  logo: string;
  primaryHex: string;
  leagueId: string;
}

export interface League {
  id: string;
  name: string;
  logo: string;
  description: string;
}

export type AppStep = 'landing' | 'upload' | 'league-select' | 'customize' | 'processing' | 'result';

export interface SwapState {
  image: string | null;
  league: League | null;
  team: Team | null;
  number: string;
  removeBackground: boolean;
}