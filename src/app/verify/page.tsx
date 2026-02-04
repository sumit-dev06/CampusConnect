// src/app/verify/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { isSignInWithEmailLink, signInWithEmailLink } from "firebase/auth";
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

export default function VerifyPage() {
  const router = useRouter();
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    // 1. Check if the link is a valid sign-in link
    if (isSignInWithEmailLink(auth, window.location.href)) {
      
      // 2. Get the email we saved earlier (so the user doesn't have to type it again)
      let email = window.localStorage.getItem('emailForSignIn');
      
      // Safety check: If for some reason the email is lost, ask for it again
      if (!email) {
        email = window.prompt('Please provide your email for confirmation');
      }

      // 3. Complete the Sign-In
      if (email) {
        signInWithEmailLink(auth, email, window.location.href)
          .then((result) => {
            // Success!
            window.localStorage.removeItem('emailForSignIn'); // Clean up
            setStatus('Success! Redirecting...');
            
            // 4. Send them to the Dashboard (or Onboarding)
            // For now, let's go back home, but we will change this soon.
            setTimeout(() => router.push('/dashboard'), 2000); 
          })
          .catch((error) => {
            console.error(error);
            setStatus('Error verifying link. Link might be expired.');
          });
      }
    } else {
      setStatus('Invalid Link.');
    }
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center flex-col p-6">
      <h1 className="text-2xl font-bold mb-4">{status}</h1>
      {status === 'Success! Redirecting...' && (
        <p className="text-green-600">Welcome to Campus Market!</p>
      )}
    </div>
  );
}