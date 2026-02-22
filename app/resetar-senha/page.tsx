'use client';

import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("As senhas não coincidem!");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      toast.error("Erro ao atualizar: " + error.message);
    } else {
      toast.success("Senha atualizada com sucesso!");
      router.push('/login');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans p-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase mb-6">Nova Senha</h2>
        
        <form onSubmit={handleUpdatePassword} className="space-y-6">
          <input 
            type="password" placeholder="Nova Senha" required
            className="w-full pb-2 border-b-2 border-gray-200 focus:border-black outline-none"
            onChange={(e) => setPassword(e.target.value)}
          />
          <input 
            type="password" placeholder="Confirme a Nova Senha" required
            className="w-full pb-2 border-b-2 border-gray-200 focus:border-black outline-none"
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <button 
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-full font-bold uppercase text-xs tracking-widest shadow-xl"
          >
            {loading ? 'ATUALIZANDO...' : 'Confirmar Nova Senha'}
          </button>
        </form>
      </div>
    </div>
  );
}