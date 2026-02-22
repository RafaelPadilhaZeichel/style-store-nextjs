'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AdminPanel() {
  const [loading, setLoading] = useState(false);
  const [produtos, setProdutos] = useState<any[]>([]);
  
  const [novoProduto, setNovoProduto] = useState({
    nome: '',
    preco: '',
    imagem_url: '',
    categoria: 'camisetas',
    descricao: '',
    estoque: '0'
  });

  useEffect(() => {
    carregarProdutos();
  }, []);

  const carregarProdutos = async () => {
    const { data } = await supabase.from('produtos').select('*').order('created_at', { ascending: false });
    if (data) setProdutos(data);
  };

  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('produtos').insert([
      { 
        nome: novoProduto.nome,
        preco: parseFloat(novoProduto.preco),
        imagem_url: novoProduto.imagem_url,
        categoria: novoProduto.categoria,
        descricao: novoProduto.descricao,
        estoque: parseInt(novoProduto.estoque) || 0
      }
    ]);

    if (error) {
      toast.error("Erro ao cadastrar: " + error.message);
    } else {
      toast.success("Produto cadastrado!");
      setNovoProduto({ nome: '', preco: '', imagem_url: '', categoria: 'camisetas', descricao: '', estoque: '0' });
      carregarProdutos();
    }
    setLoading(false);
  };

  const excluirProduto = async (id: number) => {
    if (!confirm("Deseja realmente excluir este produto?")) return;
    const { error } = await supabase.from('produtos').delete().eq('id', id);
    if (error) toast.error("Erro ao excluir: Verifique se este item possui vendas.");
    else {
      toast.success("Produto removido");
      carregarProdutos();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-black">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter uppercase">Admin Panel</h1>
            <p className="text-gray-400 text-xs font-bold tracking-widest uppercase mt-1">Gestão de Estoque e Catálogo</p>
          </div>
          <div className="flex space-x-3">
            <Link href="/admin/vendas" className="bg-black text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-zinc-800 transition-all uppercase tracking-widest shadow-lg">
              Ver Vendas 📈
            </Link>
            <Link href="/" className="bg-white border border-gray-200 px-6 py-2 rounded-xl text-xs font-bold hover:bg-gray-50 transition-all uppercase tracking-widest">
              Ver Loja
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Formulário de Cadastro */}
          <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100 h-fit">
            <h2 className="text-xl font-bold mb-6">Cadastrar Novo Item</h2>
            <form onSubmit={handleCadastrar} className="space-y-4">
              <input 
                type="text" placeholder="Nome do Produto" required
                className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all"
                value={novoProduto.nome}
                onChange={(e) => setNovoProduto({...novoProduto, nome: e.target.value})}
              />
              <div className="flex gap-4">
                <input 
                  type="number" step="0.01" placeholder="Preço" required
                  className="w-1/2 p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all"
                  value={novoProduto.preco}
                  onChange={(e) => setNovoProduto({...novoProduto, preco: e.target.value})}
                />
                <input 
                  type="number" placeholder="Estoque" required
                  className="w-1/2 p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all"
                  value={novoProduto.estoque}
                  onChange={(e) => setNovoProduto({...novoProduto, estoque: e.target.value})}
                />
              </div>
              <input 
                type="text" placeholder="URL da Imagem" required
                className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all"
                value={novoProduto.imagem_url}
                onChange={(e) => setNovoProduto({...novoProduto, imagem_url: e.target.value})}
              />
              <select 
                className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all appearance-none font-bold text-xs uppercase tracking-widest"
                value={novoProduto.categoria}
                onChange={(e) => setNovoProduto({...novoProduto, categoria: e.target.value})}
              >
                <option value="camisetas">Camisetas</option>
                <option value="jaquetas">Jaquetas</option>
                <option value="calças">Calças</option>
                <option value="calçados">Calçados</option>
                <option value="acessórios">Acessórios</option>
              </select>
              <textarea 
                placeholder="Descrição técnica" required rows={3}
                className="w-full p-4 bg-gray-50 rounded-xl outline-none focus:ring-2 focus:ring-black transition-all"
                value={novoProduto.descricao}
                onChange={(e) => setNovoProduto({...novoProduto, descricao: e.target.value})}
              />
              <button 
                type="submit" disabled={loading}
                className="w-full bg-black text-white py-4 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-gray-800 transition-all disabled:opacity-50 shadow-xl"
              >
                {loading ? 'SALVANDO...' : 'CADASTRAR PRODUTO'}
              </button>
            </form>
          </div>

          {/* Listagem de Produtos (Tabela Corrigida) */}
          <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] shadow-xl border border-gray-100">
            <h2 className="text-xl font-bold mb-6 italic tracking-tighter">ITENS NO CATÁLOGO ({produtos.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b">
                    <th className="pb-4">Produto</th>
                    <th className="pb-4 text-center">Estoque</th>
                    <th className="pb-4 text-center">Preço</th>
                    <th className="pb-4 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {produtos.map((p) => (
                    <tr key={p.id} className="group">
                      <td className="py-4 flex items-center space-x-4">
                        <img src={p.imagem_url} className="w-10 h-14 object-cover rounded-lg bg-gray-50 shadow-sm" alt={p.nome} />
                        <div>
                          <p className="font-bold text-sm uppercase leading-none">{p.nome}</p>
                          <p className="text-[10px] text-gray-400 font-medium mt-1 uppercase tracking-tighter">{p.categoria}</p>
                        </div>
                      </td>
                      <td className="py-4 text-center">
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full ${p.estoque <= 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                          {p.estoque || 0} UN
                        </span>
                      </td>
                      <td className="py-4 text-center font-black text-sm italic">R$ {parseFloat(p.preco).toFixed(2)}</td>
                      <td className="py-4 text-right">
                        <button 
                          onClick={() => excluirProduto(p.id)}
                          className="text-[10px] font-black text-red-500 border border-red-500 px-3 py-1 rounded-lg hover:bg-red-500 hover:text-white transition-all uppercase"
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}