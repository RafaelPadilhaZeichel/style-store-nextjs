'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Link from 'next/link';

export default function CheckoutPage() {
  const [carrinho, setCarrinho] = useState<any[]>([]);
  const [produtosDB, setProdutosDB] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processando, setProcessando] = useState(false);
  const router = useRouter();

  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState({
    logradouro: '',
    bairro: '',
    cidade: '',
    uf: '',
    numero: ''
  });
  const [valorFrete, setValorFrete] = useState(0);

  useEffect(() => {
    const carregarDados = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUser(user);

      const [resProds, resCart] = await Promise.all([
        supabase.from('produtos').select('*'),
        supabase.from('carrinho').select('*').eq('user_id', user.id)
      ]);

      if (resProds.data) setProdutosDB(resProds.data);
      if (resCart.data) setCarrinho(resCart.data);
      setLoading(false);
    };
    carregarDados();
  }, [router]);

  const buscarCEP = async (valor: string) => {
    const cepLimpo = valor.replace(/\D/g, '');
    setCep(valor); // Mantém a máscara visual se quiser

    if (cepLimpo.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        const data = await response.json();

        if (!data.erro) {
          setEndereco(prev => ({
            ...prev,
            logradouro: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade,
            uf: data.uf
          }));

          const { data: freteDB } = await supabase
            .from('configuracao_frete')
            .select('valor_frete')
            .eq('estado_sigla', data.uf)
            .single();
          
          setValorFrete(freteDB?.valor_frete || 25.00);
          toast.success("Frete calculado para " + data.uf);
        }
      } catch (err) {
        toast.error("Erro ao validar CEP");
      }
    }
  };

  const subtotal = carrinho.reduce((acc, item) => {
    const info = produtosDB.find(p => p.id === item.produto_id);
    return acc + (Number(info?.preco || 0) * item.quantidade);
  }, 0);

  const finalizarPedido = async () => {
    if (!endereco.numero || !cep) return toast.error("Preencha o endereço!");
    setProcessando(true);

    try {
      // 1. Criar Pedido com endereço e frete
      const { data: pedido, error: errPed } = await supabase
        .from('pedidos')
        .insert({ 
          user_id: user.id, 
          total: subtotal + valorFrete, 
          cep: cep,
          endereco_completo: `${endereco.logradouro}, ${endereco.numero} - ${endereco.bairro}, ${endereco.cidade}/${endereco.uf}`,
          valor_frete: valorFrete,
          status: 'pago' 
        })
        .select().single();

      if (errPed) throw errPed;

      // 2. Inserir Itens (A trigger no banco vai baixar o estoque automaticamente aqui!)
      const itens = carrinho.map(item => {
        const info = produtosDB.find(p => p.id === item.produto_id);
        return {
          pedido_id: pedido.id,
          produto_id: item.produto_id,
          quantidade: item.quantidade,
          preco_unitario: Number(info?.preco),
          tamanho: item.tamanho
        };
      });

      await supabase.from('itens_pedido').insert(itens);
      await supabase.from('carrinho').delete().eq('user_id', user.id);

      toast.success("Compra finalizada!");
      router.push('/sucesso');
    } catch (e: any) {
      toast.error(e.message);
      setProcessando(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-black italic">STYLE.</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans p-4 md:p-12">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
            <h2 className="text-xl font-black uppercase mb-6">Onde entregamos?</h2>
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="CEP" className="p-4 bg-gray-50 rounded-xl outline-none focus:ring-1 focus:ring-black" value={cep} onChange={(e) => buscarCEP(e.target.value)} />
              <input type="text" placeholder="Número" className="p-4 bg-gray-50 rounded-xl outline-none focus:ring-1 focus:ring-black" value={endereco.numero} onChange={(e) => setEndereco({...endereco, numero: e.target.value})} />
              <input type="text" readOnly placeholder="Rua" className="col-span-2 p-4 bg-gray-100 rounded-xl text-gray-400" value={endereco.logradouro} />
              <input type="text" readOnly placeholder="Cidade/UF" className="p-4 bg-gray-100 rounded-xl text-gray-400" value={endereco.cidade ? `${endereco.cidade}/${endereco.uf}` : ''} />
              <input type="text" readOnly placeholder="Bairro" className="p-4 bg-gray-100 rounded-xl text-gray-400" value={endereco.bairro} />
            </div>
          </div>
        </div>

        <div className="bg-black text-white p-8 rounded-[2rem] shadow-2xl h-fit">
          <h3 className="text-[10px] font-bold uppercase tracking-widest mb-8 opacity-50">Resumo Final</h3>
          <div className="space-y-4 mb-8 text-xs font-bold">
            <div className="flex justify-between"><span>SUBTOTAL</span><span>R$ {subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>FRETE</span><span>R$ {valorFrete.toFixed(2)}</span></div>
            <div className="h-px bg-white/10" />
            <div className="flex justify-between text-2xl font-black italic"><span>TOTAL</span><span>R$ {(subtotal + valorFrete).toFixed(2)}</span></div>
          </div>
          <button onClick={finalizarPedido} disabled={processando} className="w-full bg-white text-black py-4 rounded-xl font-black uppercase text-[10px] tracking-widest active:scale-95 transition-all">
            {processando ? 'PROCESSANDO...' : 'CONFIRMAR PAGAMENTO'}
          </button>
        </div>
      </div>
    </div>
  );
}