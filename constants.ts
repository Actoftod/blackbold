import { Team, League } from './types';

/**
 * jerseyswap Bucket Mapping
 * Base URL: https://storage.googleapis.com/jerseyswap/
 */
const BUCKET_BASE_URL = 'https://storage.googleapis.com/jerseyswap';

export const ASSET_PATHS = {
  // Brand & Identity
  LEAGUES: `${BUCKET_BASE_URL}/leagues`,  // e.g. nba.png, nfl.png
  LOGOS: `${BUCKET_BASE_URL}/logos`,      // General UI logos/icons
  
  // Sports Content
  TEAMS: `${BUCKET_BASE_URL}/teams`,      // e.g. nfl/KC.svg, nba/lakers.svg
  PLAYERS: `${BUCKET_BASE_URL}/players`,  // Action shots for swapping
  
  // User & App Data
  UPLOADS: `${BUCKET_BASE_URL}/uploads`,  // Raw user uploads
  PROFILES: `${BUCKET_BASE_URL}/profiles`,// User avatars
  SWAPS: `${BUCKET_BASE_URL}/swaps`,      // Final AI-generated results
};

/**
 * Helper to get a full URL for any asset in the jerseyswap bucket.
 */
export const getAssetUrl = (folder: keyof typeof ASSET_PATHS, fileName: string) => {
  if (!fileName) return '';
  return `${ASSET_PATHS[folder]}/${fileName}`;
};

export const LEAGUES: League[] = [
  {
    id: 'ea-sports',
    name: 'EA SPORTS',
    logo: getAssetUrl('LEAGUES', 'ea.png'),
    description: "IT'S IN THE GAME"
  },
  {
    id: 'nfl',
    name: 'NFL',
    logo: getAssetUrl('LEAGUES', 'nfl.png'),
    description: 'NATIONAL FOOTBALL LEAGUE'
  },
  {
    id: 'nba',
    name: 'NBA',
    logo: getAssetUrl('LEAGUES', 'nba.png'),
    description: 'NATIONAL BASKETBALL ASSOCIATION'
  },
  {
    id: 'mlb',
    name: 'MLB',
    logo: getAssetUrl('LEAGUES', 'mlb.png'),
    description: 'MAJOR LEAGUE BASEBALL'
  },
  {
    id: 'nhl',
    name: 'NHL',
    logo: getAssetUrl('LEAGUES', 'nhl.png'),
    description: 'NATIONAL HOCKEY LEAGUE'
  },
  {
    id: 'mls',
    name: 'MLS',
    logo: getAssetUrl('LEAGUES', 'mls.png'),
    description: 'MAJOR LEAGUE SOCCER'
  },
  {
    id: 'ncaa-fb',
    name: 'NCAA FB',
    logo: getAssetUrl('LEAGUES', 'ncaafootball.png'),
    description: 'NCAA FOOTBALL'
  },
  {
    id: 'ncaa-bk',
    name: 'NCAA BK',
    logo: getAssetUrl('LEAGUES', 'ncaabasketball.png'),
    description: 'NCAA BASKETBALL'
  },
  {
    id: '2k',
    name: 'NBA 2K',
    logo: getAssetUrl('LEAGUES', '2k.png'),
    description: 'EXPERIENCE THE GAME'
  },
  {
    id: 'theshow',
    name: 'MLB THE SHOW',
    logo: getAssetUrl('LEAGUES', 'theshow.png'),
    description: 'OWN THE SHOW'
  }
];

export const TEAMS: Team[] = [
  // EA SPORTS (Game Franchises)
  { id: 'fc-25', leagueId: 'ea-sports', name: 'FC 25', color: 'bg-green-600', primaryHex: '#00FF00', logo: getAssetUrl('LEAGUES', 'fc.png') },
  { id: 'college-fb-25', leagueId: 'ea-sports', name: 'College FB 25', color: 'bg-blue-800', primaryHex: '#1D428A', logo: getAssetUrl('LEAGUES', 'eacollege.png') },
  { id: 'madden-25', leagueId: 'ea-sports', name: 'Madden 25', color: 'bg-blue-600', primaryHex: '#00338D', logo: getAssetUrl('LEAGUES', 'madden.png') },
  { id: 'nhl-25', leagueId: 'ea-sports', name: 'NHL 25', color: 'bg-zinc-800', primaryHex: '#111111', logo: getAssetUrl('LEAGUES', 'eanhl.png') },

  // NFL (32 Teams)
  { id: 'cardinals', leagueId: 'nfl', name: 'Arizona Cardinals', color: 'bg-red-700', primaryHex: '#97233F', logo: getAssetUrl('TEAMS', 'nfl/ARI.svg') },
  { id: 'falcons', leagueId: 'nfl', name: 'Atlanta Falcons', color: 'bg-black', primaryHex: '#A71930', logo: getAssetUrl('TEAMS', 'nfl/ATL.svg') },
  { id: 'ravens', leagueId: 'nfl', name: 'Baltimore Ravens', color: 'bg-purple-900', primaryHex: '#241773', logo: getAssetUrl('TEAMS', 'nfl/BAL.svg') },
  { id: 'bills', leagueId: 'nfl', name: 'Buffalo Bills', color: 'bg-blue-600', primaryHex: '#00338D', logo: getAssetUrl('TEAMS', 'nfl/BUF.svg') },
  { id: 'panthers', leagueId: 'nfl', name: 'Carolina Panthers', color: 'bg-blue-400', primaryHex: '#0085CA', logo: getAssetUrl('TEAMS', 'nfl/CAR.svg') },
  { id: 'bears', leagueId: 'nfl', name: 'Chicago Bears', color: 'bg-blue-900', primaryHex: '#0B162A', logo: getAssetUrl('TEAMS', 'nfl/CHI.svg') },
  { id: 'bengals', leagueId: 'nfl', name: 'Cincinnati Bengals', color: 'bg-orange-500', primaryHex: '#FB4F14', logo: getAssetUrl('TEAMS', 'nfl/CIN.svg') },
  { id: 'browns', leagueId: 'nfl', name: 'Cleveland Browns', color: 'bg-orange-900', primaryHex: '#311D00', logo: getAssetUrl('TEAMS', 'nfl/CLE.svg') },
  { id: 'cowboys', leagueId: 'nfl', name: 'Dallas Cowboys', color: 'bg-blue-900', primaryHex: '#003594', logo: getAssetUrl('TEAMS', 'nfl/DAL.svg') },
  { id: 'broncos', leagueId: 'nfl', name: 'Denver Broncos', color: 'bg-orange-600', primaryHex: '#FB4F14', logo: getAssetUrl('TEAMS', 'nfl/DEN.svg') },
  { id: 'lions', leagueId: 'nfl', name: 'Detroit Lions', color: 'bg-blue-500', primaryHex: '#0076B6', logo: getAssetUrl('TEAMS', 'nfl/DET.svg') },
  { id: 'packers', leagueId: 'nfl', name: 'Green Bay Packers', color: 'bg-green-800', primaryHex: '#203731', logo: getAssetUrl('TEAMS', 'nfl/GB.svg') },
  { id: 'texans', leagueId: 'nfl', name: 'Houston Texans', color: 'bg-blue-900', primaryHex: '#03202F', logo: getAssetUrl('TEAMS', 'nfl/HOU.svg') },
  { id: 'colts', leagueId: 'nfl', name: 'Indianapolis Colts', color: 'bg-blue-700', primaryHex: '#002C5F', logo: getAssetUrl('TEAMS', 'nfl/IND.svg') },
  { id: 'jaguars', leagueId: 'nfl', name: 'Jacksonville Jaguars', color: 'bg-teal-700', primaryHex: '#006778', logo: getAssetUrl('TEAMS', 'nfl/JAC.svg') },
  { id: 'chiefs', leagueId: 'nfl', name: 'Kansas City Chiefs', color: 'bg-red-600', primaryHex: '#E31837', logo: getAssetUrl('TEAMS', 'nfl/KC.svg') },
  { id: 'raiders', leagueId: 'nfl', name: 'Las Vegas Raiders', color: 'bg-zinc-500', primaryHex: '#000000', logo: getAssetUrl('TEAMS', 'nfl/LVR.svg') },
  { id: 'chargers', leagueId: 'nfl', name: 'LA Chargers', color: 'bg-blue-400', primaryHex: '#0080C6', logo: getAssetUrl('TEAMS', 'nfl/LAC.svg') },
  { id: 'rams', leagueId: 'nfl', name: 'LA Rams', color: 'bg-blue-600', primaryHex: '#003594', logo: getAssetUrl('TEAMS', 'nfl/LAR.svg') },
  { id: 'dolphins', leagueId: 'nfl', name: 'Miami Dolphins', color: 'bg-teal-400', primaryHex: '#008E97', logo: getAssetUrl('TEAMS', 'nfl/MIA.svg') },
  { id: 'vikings', leagueId: 'nfl', name: 'Minnesota Vikings', color: 'bg-purple-800', primaryHex: '#4F2683', logo: getAssetUrl('TEAMS', 'nfl/MIN.svg') },
  { id: 'patriots', leagueId: 'nfl', name: 'New England Patriots', color: 'bg-blue-900', primaryHex: '#002244', logo: getAssetUrl('TEAMS', 'nfl/NE.svg') },
  { id: 'saints', leagueId: 'nfl', name: 'New Orleans Saints', color: 'bg-amber-600', primaryHex: '#D3BC8D', logo: getAssetUrl('TEAMS', 'nfl/NO.svg') },
  { id: 'giants', leagueId: 'nfl', name: 'NY Giants', color: 'bg-blue-800', primaryHex: '#0B2265', logo: getAssetUrl('TEAMS', 'nfl/NYG.svg') },
  { id: 'jets', leagueId: 'nfl', name: 'NY Jets', color: 'bg-green-900', primaryHex: '#125740', logo: getAssetUrl('TEAMS', 'nfl/NYJ.svg') },
  { id: 'eagles', leagueId: 'nfl', name: 'Philadelphia Eagles', color: 'bg-green-800', primaryHex: '#004C54', logo: getAssetUrl('TEAMS', 'nfl/PHI.svg') },
  { id: 'steelers', leagueId: 'nfl', name: 'Pittsburgh Steelers', color: 'bg-black', primaryHex: '#FFB612', logo: getAssetUrl('TEAMS', 'nfl/PIT.svg') },
  { id: '49ers', leagueId: 'nfl', name: 'SF 49ers', color: 'bg-red-700', primaryHex: '#AA0000', logo: getAssetUrl('TEAMS', 'nfl/SF.svg') },
  { id: 'seahawks', leagueId: 'nfl', name: 'Seattle Seahawks', color: 'bg-blue-900', primaryHex: '#002244', logo: getAssetUrl('TEAMS', 'nfl/SEA.svg') },
  { id: 'buccaneers', leagueId: 'nfl', name: 'TB Buccaneers', color: 'bg-red-600', primaryHex: '#D50A0A', logo: getAssetUrl('TEAMS', 'nfl/TB.svg') },
  { id: 'titans', leagueId: 'nfl', name: 'Tennessee Titans', color: 'bg-blue-700', primaryHex: '#0C2340', logo: getAssetUrl('TEAMS', 'nfl/TEN.svg') },
  { id: 'commanders', leagueId: 'nfl', name: 'Washington Commanders', color: 'bg-red-900', primaryHex: '#5A1414', logo: getAssetUrl('TEAMS', 'nfl/WAS.svg') },

  // NBA (Sample Selection)
  { id: 'lakers', leagueId: 'nba', name: 'LA Lakers', color: 'bg-purple-600', primaryHex: '#552583', logo: getAssetUrl('TEAMS', 'nba/lakers.svg') },
  { id: 'bulls', leagueId: 'nba', name: 'Chicago Bulls', color: 'bg-red-600', primaryHex: '#CE1141', logo: getAssetUrl('TEAMS', 'nba/bulls.svg') },
  { id: 'warriors', leagueId: 'nba', name: 'GS Warriors', color: 'bg-blue-600', primaryHex: '#1D428A', logo: getAssetUrl('TEAMS', 'nba/warriors.svg') },
];

export const SYSTEM_INSTRUCTION = `You are an elite AI image editor specializing in sports "Jersey Swaps". 
Your task is to take an image of an athlete and seamlessly change their current jersey to a new team's jersey.
Maintain the exact pose, facial features, lighting, and environmental context of the original photo.
Update the jersey colors, team logo, and jersey number as specified. 
The result must look hyper-realistic, as if the athlete was professionally photographed in the new uniform.`;