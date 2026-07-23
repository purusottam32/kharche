import { EmptyState } from 'kharche';

export const NoExpenses = () => (
  <div style={{ width: 360 }}>
    <EmptyState
      icon="cafe-outline"
      title="No kharcha yet"
      subtitle="Let’s keep track of today’s spending — tap + to add your first one."
    />
  </div>
);

export const AllSettled = () => (
  <div style={{ width: 360 }}>
    <EmptyState
      icon="people-outline"
      title="All square!"
      subtitle="No borrowed money, no forgotten dues. Hopefully it stays that way."
    />
  </div>
);
