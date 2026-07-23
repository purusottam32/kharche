import { LabeledInput } from 'kharche';

export const Empty = () => (
  <div style={{ display: 'grid', gap: 20, width: 320 }}>
    <LabeledInput label="Friend's name" placeholder="e.g. Rahul" />
    <LabeledInput label="Note" placeholder="What was it for? (optional)" />
  </div>
);

export const Filled = () => (
  <div style={{ display: 'grid', gap: 20, width: 320 }}>
    <LabeledInput label="Friend's name" value="Rahul" onChangeText={() => {}} />
    <LabeledInput label="Amount (₹)" value="500" onChangeText={() => {}} />
  </div>
);
