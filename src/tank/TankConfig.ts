export interface TankConfig {
  width: number;
  height: number;
  sandHeight: number;
  waterColor: string;
  sandColor: string;
}

export const DEFAULT_TANK_CONFIG: TankConfig = {
  width: 800,
  height: 600,
  sandHeight: 80,
  waterColor: '#1a3a5c',
  sandColor: '#c2a366',
};
