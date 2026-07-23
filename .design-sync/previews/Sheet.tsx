import { Button, LabeledInput, Sheet } from 'kharche';

export const EntryForm = () => (
  <Sheet visible title="New Entry" onClose={() => {}}>
    <div style={{ display: 'grid', gap: 20 }}>
      <LabeledInput label="Friend's name" placeholder="e.g. Rahul" />
      <LabeledInput label="Amount (₹)" placeholder="0" />
      <Button label="Save" onPress={() => {}} />
    </div>
  </Sheet>
);
