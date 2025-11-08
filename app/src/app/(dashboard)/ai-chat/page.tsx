import { AICofounderChat } from '@/components/features/AICofounderChat';

export default function AIChatPage() {
  return (
    <div className="h-full p-6">
      <div className="h-[80vh] relative">
        <AICofounderChat 
          userName="" 
          agencyName=""
          soundEnabled={false}
        />
      </div>
    </div>
  );
}
