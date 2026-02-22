'use client';

import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-8">
      <div className="text-center">
        <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-4xl font-black italic tracking-tighter uppercase mb-4">Pedido Confirmado!</h1>
        <p className="text-gray-400 text-sm max-w-xs mx-auto mb-10">Obrigado por escolher a STYLE. Você receberá os detalhes no seu e-mail.</p>
        <Link href="/" className="bg-black text-white px-10 py-4 rounded-full font-bold uppercase text-[10px] tracking-widest">
          Voltar para Início
        </Link>
      </div>
    </div>
  );
}