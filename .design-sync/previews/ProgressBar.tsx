import { ProgressBar } from 'kharche';

export const CategoryShares = () => (
  <div style={{ display: 'grid', gap: 16, width: 320 }}>
    <ProgressBar fraction={0.67} color="#C2410C" />
    <ProgressBar fraction={0.33} color="#0E7490" />
    <ProgressBar fraction={0.1} color="#4F46E5" />
  </div>
);

export const FullAndEmpty = () => (
  <div style={{ display: 'grid', gap: 16, width: 320 }}>
    <ProgressBar fraction={1} color="#15803D" />
    <ProgressBar fraction={0} color="#C2410C" />
  </div>
);
