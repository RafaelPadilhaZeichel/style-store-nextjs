'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MeusPedidos() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const carregarPedidos = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { data, error } = await supabase
        .from('pedidos')
        .select(`
          *,
          itens_pedido (
            quantidade,
            preco_unitario,
            tamanho,
            produtos (nome, imagem_url)
          )
        `)
        .eq('user_id', user.id) // Filtro essencial: apenas os meus!
        .order('created_at', { ascending: false });

      if (data) setPedidos(data);
      setLoading(false);
    };

    carregarPedidos();
  }, [router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black italic">CARREGANDO HISTÓRICO...</div>;

  return (
    <div className="min-h-screen bg-white text-black font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase">Meus Pedidos</h1>
            <p className="text-gray-400 text-[10px] font-bold tracking-widest uppercase">Histórico de compras</p>
          </div>
          <Link href="/" className="text-[10px] font-black uppercase border-b-2 border-black">Voltar para Loja</Link>
        </header>

        {pedidos.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-[3rem]">
            <p className="font-bold text-gray-400 uppercase text-xs tracking-widest">Você ainda não realizou pedidos.</p>
            <Link href="/" className="inline-block mt-6 bg-black text-white px-8 py-4 rounded-full font-black text-[10px] uppercase">Começar a comprar</Link>
          </div>
        ) : (
          <div className="space-y-8">
            {pedidos.map((pedido) => (
              <div key={pedido.id} className="border border-gray-100 rounded-[2.5rem] p-8 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-col md:flex-row justify-between mb-8 gap-4">
                  <div>
                    <span className="text-[9px] font-black bg-gray-100 px-3 py-1 rounded-full uppercase tracking-widest">Pedido #{pedido.id.slice(0, 8)}</span>
                    <p className="text-xs text-gray-400 font-bold mt-2 uppercase">{new Date(pedido.created_at).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Status</p>
                    <p className="font-black text-green-600 uppercase italic text-sm">{pedido.status}</p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {pedido.itens_pedido.map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl">
                      <img src={item.produtos?.imagem_url} className="w-12 h-16 object-cover rounded-lg" alt="" />
                      <div className="flex-1">
                        <p className="font-bold text-xs uppercase">{item.produtos?.nome}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Tam: {item.tamanho} | Qtd: {item.quantidade}</p>
                      </div>
                      <p className="font-black italic text-xs">R$ {parseFloat(item.preco_unitario).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-8">
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase mb-2">Endereço de Entrega</p>
                    <p className="text-[10px] font-medium text-gray-600 leading-relaxed uppercase">{pedido.endereco_completo}</p>
                  </div>
                  <div className="text-right flex flex-col justify-end">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Total pago</p>
                    <p className="text-2xl font-black italic">R$ {parseFloat(pedido.total).toFixed(2)}</p>
                    <p className="text-[9px] text-gray-400 font-bold uppercase">(Frete incluso: R$ {parseFloat(pedido.valor_frete).toFixed(2)})</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}