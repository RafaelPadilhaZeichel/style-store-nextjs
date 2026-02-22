'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function AdminVendas() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarVendas();
  }, []);

  const carregarVendas = async () => {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        *,
        itens_pedido (
          quantidade,
          preco_unitario,
          tamanho,
          produtos (nome)
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      toast.error("Erro ao carregar vendas");
    } else {
      setPedidos(data);
    }
    setLoading(false);
  };

  const totalFaturado = pedidos.reduce((acc, p) => acc + Number(p.total), 0);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black italic">CARREGANDO DASHBOARD...</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase">Sales Dashboard</h1>
            <p className="text-gray-400 text-[10px] font-bold tracking-[0.3em] uppercase mt-1">Gestão Transacional de Pedidos</p>
          </div>
          <div className="flex space-x-4">
            <Link href="/admin" className="bg-white border px-6 py-3 rounded-2xl text-[10px] font-bold uppercase hover:bg-gray-100 transition-all shadow-sm">Produtos</Link>
            <Link href="/" className="bg-black text-white px-6 py-3 rounded-2xl text-[10px] font-bold uppercase hover:bg-zinc-800 transition-all shadow-lg">Ver Loja</Link>
          </div>
        </header>

        {/* MÉTRICAS RÁPIDAS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Faturamento Total</p>
            <p className="text-3xl font-black italic">R$ {totalFaturado.toFixed(2)}</p>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Volume de Pedidos</p>
            <p className="text-3xl font-black italic">{pedidos.length}</p>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Ticket Médio</p>
            <p className="text-3xl font-black italic">R$ {pedidos.length > 0 ? (totalFaturado / pedidos.length).toFixed(2) : '0.00'}</p>
          </div>
        </div>

        {/* LISTAGEM DE PEDIDOS */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <th className="p-8">ID / Data</th>
                  <th className="p-8">Logística de Entrega</th>
                  <th className="p-8">Itens Comprados</th>
                  <th className="p-8">Financeiro</th>
                  <th className="p-8 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pedidos.map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-8">
                      <p className="font-bold text-xs font-mono">{pedido.id.slice(0, 8)}...</p>
                      <p className="text-[10px] text-gray-400 font-bold mt-1 uppercase">
                        {new Date(pedido.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </td>
                    
                    {/* NOVA COLUNA: LOGÍSTICA */}
                    <td className="p-8">
                      <p className="text-[10px] font-bold uppercase text-gray-400 mb-1">Destinatário:</p>
                      <p className="text-[10px] font-medium leading-tight max-w-[200px] text-gray-600">
                        {pedido.endereco_completo || 'Retirada na Loja'}
                      </p>
                      <p className="text-[9px] font-black text-black mt-2 uppercase">CEP: {pedido.cep || '---'}</p>
                    </td>

                    <td className="p-8">
                      <div className="space-y-1">
                        {pedido.itens_pedido.map((item: any, idx: number) => (
                          <p key={idx} className="text-[10px] font-medium text-gray-600">
                            {item.quantidade}x {item.produtos?.nome} <span className="text-gray-400">({item.tamanho})</span>
                          </p>
                        ))}
                      </div>
                    </td>

                    <td className="p-8">
                      <p className="font-black italic text-sm text-black">R$ {parseFloat(pedido.total).toFixed(2)}</p>
                      <p className="text-[9px] text-green-600 font-bold mt-1 uppercase">Frete: R$ {parseFloat(pedido.valor_frete || 0).toFixed(2)}</p>
                    </td>

                    <td className="p-8 text-right">
                      <span className="bg-green-100 text-green-600 text-[9px] font-black uppercase px-4 py-2 rounded-full tracking-widest">
                        {pedido.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}