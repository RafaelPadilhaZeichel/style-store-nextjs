'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function ProdutoDetalhes() {
  const { id } = useParams();
  const router = useRouter();
  const [produto, setProduto] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState('M');
  const [user, setUser] = useState<any>(null);

  const tamanhos = ['P', 'M', 'G', 'GG'];

  useEffect(() => {
    const carregarProduto = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      const { data, error } = await supabase
        .from('produtos')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        toast.error("Produto não encontrado");
        router.push('/');
      } else {
        setProduto(data);
      }
      setLoading(false);
    };
    carregarProduto();
  }, [id]);

  const adicionarAoCarrinho = async () => {
    if (!user) {
      toast.error("Faça login para adicionar ao carrinho");
      router.push('/login');
      return;
    }

    // Busca se já existe o mesmo produto com o mesmo tamanho no carrinho
    const { data: existente } = await supabase
      .from('carrinho')
      .select('*')
      .eq('user_id', user.id)
      .eq('produto_id', id)
      .eq('tamanho', tamanhoSelecionado)
      .single();

    const { error } = await supabase.from('carrinho').upsert({
      user_id: user.id,
      produto_id: parseInt(id as string),
      quantidade: existente ? existente.quantidade + 1 : 1,
      tamanho: tamanhoSelecionado
    }, { onConflict: 'user_id,produto_id,tamanho' });

    if (error) {
      toast.error("Erro ao adicionar");
    } else {
      toast.success(`${produto.nome} (${tamanhoSelecionado}) adicionado!`);
      router.push('/'); // Volta para a home para ver o carrinho abrir
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      {/* Header Simples */}
      <nav className="p-8 border-b flex justify-between items-center sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <Link href="/" className="text-2xl font-black italic tracking-tighter">STYLE.</Link>
        <Link href="/" className="text-[10px] font-bold uppercase tracking-widest border-b border-black">Voltar para Loja</Link>
      </nav>

      <main className="max-w-6xl mx-auto p-8 md:p-16 grid grid-cols-1 md:grid-cols-2 gap-16">
        {/* Lado Esquerdo: Imagem */}
        <div className="aspect-[3/4] overflow-hidden rounded-[2.5rem] bg-gray-100 shadow-2xl">
          <img 
            src={produto.imagem_url} 
            alt={produto.nome} 
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </div>

        {/* Lado Direito: Informações */}
        <div className="flex flex-col justify-center">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-2">
            {produto.categoria}
          </span>
          <h1 className="text-5xl font-black italic tracking-tighter mb-4 uppercase">
            {produto.nome}
          </h1>
          <p className="text-3xl font-light mb-8 italic">R$ {parseFloat(produto.preco).toFixed(2)}</p>
          
          <div className="mb-10">
            <p className="text-gray-500 leading-relaxed text-sm max-w-md italic">
              {produto.descricao || "Peça exclusiva da nossa coleção de verão, desenvolvida com materiais sustentáveis e corte contemporâneo para o máximo conforto."}
            </p>
          </div>

          {/* Seleção de Tamanho */}
          <div className="mb-10">
            <h3 className="text-[10px] font-black uppercase tracking-widest mb-4">Selecione o Tamanho</h3>
            <div className="flex space-x-3">
              {tamanhos.map((t) => (
                <button
                  key={t}
                  onClick={() => setTamanhoSelecionado(t)}
                  className={`w-12 h-12 rounded-xl font-bold transition-all border-2 ${
                    tamanhoSelecionado === t 
                    ? 'bg-black text-white border-black scale-110' 
                    : 'bg-white text-black border-gray-100 hover:border-black'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={adicionarAoCarrinho}
            className="w-full md:w-auto bg-black text-white px-12 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-2xl hover:bg-zinc-800 transition-all active:scale-95 mb-6"
          >
            Adicionar ao Carrinho
          </button>

          <div className="flex items-center space-x-4 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
            <div className="flex items-center"><span className="mr-2">✓</span> Entrega em 3 dias</div>
            <div className="flex items-center"><span className="mr-2">✓</span> Troca Grátis</div>
          </div>
        </div>
      </main>
    </div>
  );
}