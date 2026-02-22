'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Realiza a autenticação no Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error("Credenciais inválidas: " + error.message);
      setLoading(false);
    } else {
      // 2. SINCRONIZAÇÃO: Envia itens do LocalStorage (anônimos) para o Banco
      const itensAnonimos = localStorage.getItem('cart_style');
      
      if (itensAnonimos && data.user) {
        try {
          const produtos = JSON.parse(itensAnonimos);
          const inserts = produtos.map((p: any) => ({
            user_id: data.user.id,
            produto_id: p.id,
            quantidade: 1
          }));

          // O "Bulk Insert" para salvar os itens no perfil do usuário
          await supabase.from('carrinho').insert(inserts);
        } catch (e) {
          console.error("Erro ao sincronizar carrinho:", e);
        }
      }

      // 3. RECUPERAÇÃO: Busca TODOS os itens que este usuário tem salvo no banco
      const { data: itensDoBanco } = await supabase
        .from('carrinho')
        .select('*')
        .eq('user_id', data.user.id);

      if (itensDoBanco) {
        localStorage.setItem('cart_style', JSON.stringify(itensDoBanco));
      }

      toast.success("Bem-vindo de volta!");
      
      // 4. REDIRECIONAMENTO
      router.push('/');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans text-black px-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl w-full max-w-md border border-gray-100">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-4 shadow-lg rotate-3">
            <span className="text-white text-2xl font-bold font-serif italic">S</span>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">StyleStore</h2>
          <p className="text-gray-400 text-[10px] font-bold tracking-[0.2em] mt-1">CURADORIA DE ESTILO</p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">E-mail</label>
            <input 
              type="email" 
              required
              className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-black transition-all text-sm"
              placeholder="seu@email.com"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Senha</label>
            <input 
              type="password" 
              required
              className="w-full p-4 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-black transition-all text-sm"
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
            />
            {/* ADICIONADO AQUI: Link para recuperar senha */}
            <div className="text-right mt-1">
              <Link href="/recuperar" className="text-[10px] font-bold text-gray-400 uppercase hover:text-black transition-colors">
                Esqueceu sua senha?
              </Link>
            </div>
          </div>

          <button 
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-2xl font-bold tracking-widest hover:bg-gray-800 transition-all shadow-xl active:scale-95 text-xs uppercase mt-2 disabled:opacity-50"
          >
            {loading ? 'AUTENTICANDO...' : 'Entrar na Loja'}
          </button>
        </form>

        <p className="text-center mt-10 text-xs text-gray-500 font-medium">
          Ainda não tem conta?{' '}
          <Link href="/cadastro" className="text-black font-bold border-b border-black pb-0.5 ml-1">
            Cadastre-se aqui
          </Link>
        </p>
      </div>
    </div>
  );
}