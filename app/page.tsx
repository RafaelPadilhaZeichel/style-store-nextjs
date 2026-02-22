'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from './lib/supabase';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [produtosDB, setProdutosDB] = useState<any[]>([]);
  const [produtosFiltrados, setProdutosFiltrados] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState('todos');
  const [ordenacao, setOrdenacao] = useState('relevancia');
  const [carrinho, setCarrinho] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const META_FRETE_GRATIS = 250;

  const categorias = [
    { id: 'todos', nome: 'Todos' },
    { id: 'camisetas', nome: 'Camisas' },
    { id: 'jaquetas', nome: 'Casacos' },
    { id: 'calças', nome: 'Calças' },
    { id: 'calçados', nome: 'Tênis' },
    { id: 'acessórios', nome: 'Acessórios' }
  ];

  useEffect(() => {
    const carregarTudo = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      const { data: prods } = await supabase.from('produtos').select('*');
      if (prods) {
        setProdutosDB(prods);
        setProdutosFiltrados(prods);
      }
      if (user) {
        const { data: cart } = await supabase.from('carrinho').select('*').eq('user_id', user.id);
        if (cart) setCarrinho(cart);
      } else {
        const salvo = localStorage.getItem('cart_style');
        if (salvo) setCarrinho(JSON.parse(salvo));
      }
      setLoading(false);
    };
    carregarTudo();
  }, []);

  useEffect(() => {
    let resultado = [...produtosDB];
    if (categoriaAtiva !== 'todos') resultado = resultado.filter(p => p.categoria.toLowerCase() === categoriaAtiva);
    if (busca) resultado = resultado.filter(p => p.nome.toLowerCase().includes(busca.toLowerCase()));
    
    if (ordenacao === 'menor') resultado.sort((a, b) => a.preco - b.preco);
    if (ordenacao === 'maior') resultado.sort((a, b) => b.preco - a.preco);

    setProdutosFiltrados(resultado);
  }, [busca, categoriaAtiva, ordenacao, produtosDB]);

  const subtotalCarrinho = carrinho.reduce((acc, item) => {
    const info = produtosDB.find(p => p.id === (item.produto_id || item.id));
    return acc + ((info?.preco || 0) * (item.quantidade || 1));
  }, 0);

  const adicionarAoCarrinho = async (produto: any) => {
    // Validação de Estoque antes de adicionar
    if (produto.estoque <= 0) {
      toast.error("Produto temporariamente sem estoque!");
      return;
    }

    if (user) {
      const itemExistente = carrinho.find(item => item.produto_id === produto.id);
      const { error } = await supabase.from('carrinho').upsert({
        user_id: user.id,
        produto_id: produto.id,
        quantidade: itemExistente ? itemExistente.quantidade + 1 : 1,
        tamanho: 'M'
      }, { onConflict: 'user_id,produto_id,tamanho' });
      if (!error) {
        const { data } = await supabase.from('carrinho').select('*').eq('user_id', user.id);
        if (data) setCarrinho(data);
      }
    } else {
      let novo = [...carrinho];
      const idx = novo.findIndex(item => (item.produto_id || item.id) === produto.id);
      if (idx >= 0) novo[idx].quantidade += 1;
      else novo.push({ ...produto, produto_id: produto.id, quantidade: 1, tamanho: 'M' });
      setCarrinho(novo);
      localStorage.setItem('cart_style', JSON.stringify(novo));
    }
    toast.success("Adicionado!");
    setCarrinhoAberto(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black italic animate-pulse text-2xl">STYLE.</div>;

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      {/* NAVBAR ATUALIZADA */}
      <nav className="border-b p-4 md:p-6 flex flex-col md:flex-row justify-between items-center sticky top-0 bg-white/90 backdrop-blur-xl z-30 gap-4">
        <h1 className="text-3xl font-black italic tracking-tighter cursor-pointer" onClick={() => router.push('/')}>STYLE.</h1>
        
        <div className="relative w-full max-w-xl">
          <input 
            type="text" placeholder="O que você está procurando hoje?" 
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-6 text-sm outline-none focus:ring-2 focus:ring-black transition-all"
            value={busca} onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="flex items-center space-x-6">
          {/* Link Meus Pedidos (Aparece apenas se estiver logado) */}
          {user && (
            <Link href="/meus-pedidos" className="text-[10px] font-black uppercase tracking-widest hover:line-through transition-all hidden lg:block">
              Meus Pedidos
            </Link>
          )}

          <div className="relative cursor-pointer p-2" onClick={() => setCarrinhoAberto(true)}>
            <span className="text-2xl">🛒</span>
            {carrinho.length > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {carrinho.length}
              </span>
            )}
          </div>

          {user ? (
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => supabase.auth.signOut().then(() => router.refresh())} 
                className="text-[10px] font-black border-2 border-black px-4 py-2 rounded-xl hover:bg-black hover:text-white transition-all"
              >
                SAIR
              </button>
            </div>
          ) : (
            <Link href="/login" className="text-xs font-black uppercase bg-black text-white px-6 py-3 rounded-xl shadow-lg hover:bg-zinc-800 transition-all">
              ENTRAR
            </Link>
          )}
        </div>
      </nav>

      {/* BARRA DE FILTROS E ORDENAÇÃO */}
      <div className="sticky top-[89px] bg-white border-b z-20 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex space-x-2 overflow-x-auto no-scrollbar w-full md:w-auto">
          {categorias.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoriaAtiva(cat.id)}
              className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                categoriaAtiva === cat.id ? 'bg-black text-white shadow-md' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
              }`}
            >
              {cat.nome}
            </button>
          ))}
        </div>
        <select 
          className="bg-gray-50 border-none rounded-xl py-2 px-4 text-[10px] font-bold uppercase outline-none cursor-pointer focus:ring-1 focus:ring-black"
          value={ordenacao} onChange={(e) => setOrdenacao(e.target.value)}
        >
          <option value="relevancia">Relevância</option>
          <option value="menor">Menor Preço</option>
          <option value="maior">Maior Preço</option>
        </select>
      </div>

      {/* VITRINE */}
      <main className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="flex justify-between items-center mb-8">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mostrando {produtosFiltrados.length} resultados</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {produtosFiltrados.map((prod) => (
            <div key={prod.id} className="group relative">
              <Link href={`/produto/${prod.id}`}>
                <div className="aspect-[3/4] overflow-hidden rounded-[2rem] bg-gray-50 mb-4 border border-gray-100 shadow-sm relative">
                  <img 
                    src={prod.imagem_url} 
                    alt={prod.nome} 
                    className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ${prod.estoque <= 0 ? 'grayscale opacity-50' : ''}`} 
                  />
                  {prod.estoque <= 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="bg-white/90 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-xl">Esgotado</span>
                    </div>
                  )}
                </div>
              </Link>
              <div className="flex justify-between items-start px-2">
                <div>
                  <h3 className="text-xs font-bold uppercase text-gray-900 mb-1">{prod.nome}</h3>
                  <p className="font-black text-lg text-black">R$ {parseFloat(prod.preco).toFixed(2)}</p>
                </div>
                <button 
                  onClick={() => adicionarAoCarrinho(prod)} 
                  disabled={prod.estoque <= 0}
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all shadow-sm font-bold ${
                    prod.estoque <= 0 
                    ? 'bg-gray-100 text-gray-300 cursor-not-allowed' 
                    : 'bg-white border border-gray-200 hover:bg-black hover:text-white'
                  }`}
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* GAVETA DO CARRINHO */}
      {carrinhoAberto && (
        <>
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" onClick={() => setCarrinhoAberto(false)} />
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-8 border-b flex justify-between items-center">
              <h2 className="text-2xl font-black italic tracking-tighter">CARRINHO</h2>
              <button onClick={() => setCarrinhoAberto(false)} className="text-3xl hover:rotate-90 transition-transform">✕</button>
            </div>

            <div className="p-6 bg-gray-50 border-b">
              <p className="text-[10px] font-bold uppercase mb-2">
                {subtotalCarrinho >= META_FRETE_GRATIS ? '🎉 Frete Grátis garantido!' : `Faltam R$ ${(META_FRETE_GRATIS - subtotalCarrinho).toFixed(2)} para Frete Grátis`}
              </p>
              <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                <div className="bg-black h-full transition-all duration-500" style={{ width: `${Math.min((subtotalCarrinho / META_FRETE_GRATIS) * 100, 100)}%` }} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {carrinho.length === 0 ? (
                <p className="text-center text-gray-400 font-bold uppercase text-[10px] py-20">Seu carrinho está vazio</p>
              ) : (
                carrinho.map((item, idx) => {
                  const info = produtosDB.find(p => p.id === (item.produto_id || item.id));
                  if(!info) return null;
                  return (
                    <div key={idx} className="flex space-x-4 items-center animate-in fade-in slide-in-from-bottom-2">
                      <img src={info.imagem_url} className="w-16 h-20 object-cover rounded-xl shadow-sm bg-gray-50" />
                      <div className="flex-1">
                        <p className="font-bold text-xs uppercase text-black">{info.nome}</p>
                        <p className="text-[10px] font-bold text-gray-400">TAM: {item.tamanho} | QTD: {item.quantidade}</p>
                        <p className="font-black text-black">R$ {(info.preco * item.quantidade).toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-8 border-t space-y-4 bg-gray-50/50">
              <div className="flex justify-between font-black text-2xl tracking-tighter">
                <span>TOTAL</span>
                <span>R$ {subtotalCarrinho.toFixed(2)}</span>
              </div>
              <button 
                onClick={() => router.push('/checkout')} 
                disabled={carrinho.length === 0}
                className="w-full bg-black text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-20"
              >
                FINALIZAR PEDIDO
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}