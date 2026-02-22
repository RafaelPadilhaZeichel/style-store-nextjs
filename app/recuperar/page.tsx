'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function RecoverPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/resetar-senha`,
    });

    if (error) {
      toast.error("Erro: " + error.message);
    } else {
      toast.success("E-mail de recuperação enviado!");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans p-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-gray-100">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-2">Recuperar Senha</h2>
        <p className="text-gray-400 text-xs mb-8">Enviaremos um link de acesso para o seu e-mail.</p>

        <form onSubmit={handleRecover} className="space-y-6">
          <input 
            type="email" placeholder="Seu e-mail cadastrado" required
            className="w-full pb-2 border-b-2 border-gray-200 focus:border-black outline-none transition-all bg-transparent text-gray-900"
            onChange={(e) => setEmail(e.target.value)}
          />
          <button 
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest shadow-xl hover:bg-gray-800 transition-all"
          >
            {loading ? 'ENVIANDO...' : 'Enviar Link de Recuperação'}
          </button>
        </form>

        <p className="text-center mt-8 text-xs">
          Lembrou a senha? <Link href="/login" className="font-bold border-b border-black">Voltar ao login</Link>
        </p>
      </div>
    </div>
  );
}