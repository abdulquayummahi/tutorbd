import { redirect } from 'next/navigation';

export default function Home() {
  // This instantly redirects anyone visiting "http://localhost:7000/" 
  // to "http://localhost:7000/login"
  redirect('/login');
}