export enum Tab {
  DASHBOARD = 'DASHBOARD',
  CODE = 'CODE',
  ANALYSIS = 'ANALYSIS'
}

export interface HeatSample {
  id: number;
  input: Float32Array; // Flattened 64x64
  groundTruth: Float32Array; // Flattened 64x64
  prediction: Float32Array; // Simulated prediction
}
