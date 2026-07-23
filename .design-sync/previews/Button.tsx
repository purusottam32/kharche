import { Button } from 'kharche';

export const Variants = () => (
  <div style={{ display: 'grid', gap: 12, width: 320 }}>
    <Button label="Save" onPress={() => {}} />
    <Button label="Cancel" variant="secondary" onPress={() => {}} />
    <Button label="Maybe later" variant="ghost" onPress={() => {}} />
  </div>
);

export const WithIcon = () => (
  <div style={{ display: 'grid', gap: 12, width: 320 }}>
    <Button label="Save" icon="checkmark-circle-outline" onPress={() => {}} />
    <Button label="Enable reminders & start" icon="notifications-outline" onPress={() => {}} />
  </div>
);

export const Disabled = () => (
  <div style={{ display: 'grid', gap: 12, width: 320 }}>
    <Button label="Save" disabled onPress={() => {}} />
    <Button label="Cancel" variant="secondary" disabled onPress={() => {}} />
  </div>
);
