'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';

export default function RegisterPage() {
  const router = useRouter();
  
  // Estados para os campos do formulário
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  // Estados de controle de interface (UI)
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [strength, setStrength] = useState({ score: 0, label: '', color: 'bg-gray-200' });

  // Validação de formato de e-mail (Regex)
  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) setEmailError('');
    else if (!regex.test(email)) setEmailError('Formato de e-mail inválido');
    else setEmailError('');
  };

  // Validação de força de senha (score de 0 a 4)
  const checkPassword = (pass: string) => {
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    
    const levels = [
      { label: 'Muito Fraca', color: 'bg-red-500' },
      { label: 'Fraca', color: 'bg-orange-500' },
      { label: 'Média', color: 'bg-yellow-500' },
      { label: 'Forte', color: 'bg-green-500' },
      { label: 'Muito Forte', color: 'bg-emerald-600' }
    ];
    setStrength({ score, ...levels[score] });
  };

  useEffect(() => { checkPassword(password); }, [password]);

  // Função principal de cadastro (O "Submit")
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Bloqueia se as senhas forem diferentes ou e-mail inválido
    if (password !== confirmPassword || emailError) return;

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        // Redireciona para o login após o usuário clicar no e-mail de confirmação
        emailRedirectTo: `${window.location.origin}/login`,
      }
    });

    if (error) {
      alert("Erro ao cadastrar: " + error.message);
      setLoading(false);
    } else {
      setIsSuccess(true);
      // Aguarda 3 segundos exibindo a mensagem de sucesso antes de redirecionar
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    }
  };

  // Tela de Sucesso após o cadastro
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
        <div className="bg-white p-12 rounded-[2rem] shadow-2xl text-center max-w-md border border-gray-50">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 font-sans">Quase lá!</h2>
          <p className="text-gray-500 mb-6">Enviamos um link de confirmação para o seu e-mail. Ative sua conta para acessar a loja.</p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-black h-full animate-progress-bar"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6 font-sans text-black">
      <div className="bg-white rounded-[2rem] shadow-2xl flex flex-col md:flex-row max-w-4xl w-full overflow-hidden">
        
        {/* Painel Lateral Estiloso */}
        <div className="hidden md:flex md:w-1/3 bg-black p-12 flex-col justify-between text-white">
          <h1 className="text-2xl font-serif italic tracking-widest">STYLE.</h1>
          <p className="text-sm opacity-70">A segurança dos seus dados é nossa prioridade técnica.</p>
          <div className="text-xs opacity-40">© 2026 Style Store</div>
        </div>

        {/* Formulário de Cadastro */}
        <div className="flex-1 p-10 md:p-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 tracking-tight">Crie sua conta</h2>
          
          <form className="grid grid-cols-1 gap-4" onSubmit={handleRegister}>
            <input 
              type="text" 
              placeholder="Nome completo" 
              required 
              className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black" 
              onChange={(e) => setFullName(e.target.value)} 
            />
            
            <div className="relative">
              <input 
                type="email" 
                placeholder="E-mail" 
                required 
                className={`w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 ${emailError ? 'ring-red-500' : 'focus:ring-black'}`} 
                onChange={(e) => {
                  setEmail(e.target.value);
                  validateEmail(e.target.value);
                }} 
              />
              {emailError && <span className="text-red-500 text-[10px] mt-1 ml-2 absolute -bottom-4 left-0">{emailError}</span>}
            </div>
            
            <div className="space-y-2 mt-2">
              <input 
                type="password" 
                placeholder="Senha" 
                required 
                className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black" 
                onChange={(e) => setPassword(e.target.value)} 
              />
              {password && (
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${strength.color} transition-all duration-500`} style={{ width: `${(strength.score / 4) * 100}%` }} />
                </div>
              )}
            </div>

            <input 
              type="password" 
              placeholder="Confirmar Senha" 
              required 
              className={`w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 ${confirmPassword && password !== confirmPassword ? 'ring-red-500' : 'focus:ring-black'}`}
              onChange={(e) => setConfirmPassword(e.target.value)} 
            />

            <button 
              type="submit" 
              disabled={loading || strength.score < 3 || password !== confirmPassword || !!emailError}
              className="bg-black text-white py-4 rounded-xl font-bold mt-4 hover:bg-gray-800 transition-all disabled:opacity-50 shadow-xl"
            >
              {loading ? 'PROCESSANDO...' : 'FINALIZAR CADASTRO'}
            </button>
          </form>

          <p className="mt-8 text-sm text-center text-gray-500 font-medium">
            Já é membro? <Link href="/login" className="text-black font-bold hover:underline">Faça login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}