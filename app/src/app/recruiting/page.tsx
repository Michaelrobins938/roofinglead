import { redirect } from 'next/navigation';

export default function RecruitingPage() {
  // Redirect to the dashboard's recruiting section which has the proper layout
  redirect('/dashboard/recruiting');
}
