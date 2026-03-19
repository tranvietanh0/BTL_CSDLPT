import React, { useMemo, useState } from 'react';
import { useApi } from '../hooks/useApi';
import { 
  ArrowRightLeft, 
  CheckCircle2, 
  XCircle,
  ShieldCheck,
  Loader2,
  Landmark,
  SendHorizontal
} from 'lucide-react';

type OperationType = 'deposit' | 'withdraw' | 'local-transfer' | 'inter-branch-transfer';

const Transfer: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [operationType, setOperationType] = useState<OperationType>('inter-branch-transfer');
  const [formData, setFormData] = useState({
    sourceSite: 'hn',
    destinationSite: 'dn',
    sourceAccount: '',
    destinationAccount: '',
    amount: '',
    description: 'Demo transfer'
  });

  const { loading, error, request: submitTransfer } = useApi<any>();
  const [result, setResult] = useState<any>(null);

  const operationLabels: Record<OperationType, string> = {
    deposit: 'Gửi tiền',
    withdraw: 'Rút tiền',
    'local-transfer': 'Chuyển cùng chi nhánh',
    'inter-branch-transfer': 'Chuyển khác chi nhánh'
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleConfirm = async () => {
    const amount = parseInt(formData.amount, 10);
    let endpoint = '/api/transfers';
    let payload: Record<string, string | number> = { description: formData.description, amount };

    if (operationType === 'deposit') {
      endpoint = '/api/deposits';
      payload = { ...payload, site: formData.sourceSite, accountNumber: formData.destinationAccount };
    } else if (operationType === 'withdraw') {
      endpoint = '/api/withdrawals';
      payload = { ...payload, site: formData.sourceSite, accountNumber: formData.sourceAccount };
    } else if (operationType === 'local-transfer') {
      endpoint = '/api/local-transfers';
      payload = {
        ...payload,
        site: formData.sourceSite,
        sourceAccount: formData.sourceAccount,
        destinationAccount: formData.destinationAccount
      };
    } else {
      payload = {
        ...payload,
        sourceSite: formData.sourceSite,
        destinationSite: formData.destinationSite,
        sourceAccount: formData.sourceAccount,
        destinationAccount: formData.destinationAccount
      };
    }

    const res = await submitTransfer(endpoint, 'POST', payload);
    if (res) {
      setResult(res);
      setStep(3);
    }
  };

  const resetForm = () => {
    setFormData({
      sourceSite: 'hn',
      destinationSite: 'dn',
      sourceAccount: '',
      destinationAccount: '',
      amount: '',
      description: 'Demo transfer'
    });
    setStep(1);
    setResult(null);
  };

  const requiresDestinationSite = operationType === 'inter-branch-transfer';
  const requiresSourceAccount = operationType !== 'deposit';
  const requiresDestinationAccount = operationType !== 'withdraw';
  const title = useMemo(() => operationLabels[operationType], [operationType]);

  const sites = [
    { key: 'hn', name: 'Ha Noi (Site 01)' },
    { key: 'dn', name: 'Da Nang (Site 02)' },
    { key: 'hcm', name: 'Ho Chi Minh (Site 03)' },
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Stepper Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem', position: 'relative' }}>
        {[1, 2, 3].map((s) => (
          <div key={s} style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: '0.5rem',
            zIndex: 1,
            flex: 1
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step >= s ? 'var(--primary)' : 'white',
              color: step >= s ? 'white' : 'var(--text-muted)',
              border: `2px solid ${step >= s ? 'var(--primary)' : 'var(--border)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 600,
              fontSize: '0.875rem'
            }}>
              {step > s ? <CheckCircle2 size={16} /> : s}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: step >= s ? 'var(--text-main)' : 'var(--text-muted)' }}>
              {s === 1 ? 'Details' : s === 2 ? 'Confirm' : 'Result'}
            </span>
          </div>
        ))}
        <div style={{ 
          position: 'absolute', 
          top: '16px', 
          left: '15%', 
          right: '15%', 
          height: '2px', 
          background: 'var(--border)', 
          zIndex: 0 
        }}>
          <div style={{ 
            height: '100%', 
            background: 'var(--primary)', 
            width: step === 1 ? '0%' : step === 2 ? '50%' : '100%',
            transition: 'width 0.3s'
          }} />
        </div>
      </div>

      {step === 1 && (
        <div className="card">
             <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>{title}</h3>
             <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
               {(Object.keys(operationLabels) as OperationType[]).map((type) => (
                 <button
                   key={type}
                   type="button"
                   onClick={() => setOperationType(type)}
                   style={{
                     padding: '0.6rem 1rem',
                     borderRadius: '999px',
                     border: '1px solid var(--border)',
                     background: operationType === type ? 'var(--primary)' : 'white',
                     color: operationType === type ? 'white' : 'var(--text-main)'
                   }}
                 >
                   {operationLabels[type]}
                 </button>
               ))}
             </div>
             <form onSubmit={handleNext} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div style={{ gridColumn: 'span 1' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>{operationType === 'deposit' ? 'Chi nhánh' : 'Chi nhánh nguồn'}</label>
               <select name="sourceSite" value={formData.sourceSite} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                 {sites.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}
               </select>
             </div>
             {requiresSourceAccount && <div style={{ gridColumn: 'span 1' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Tài khoản nguồn</label>
               <input name="sourceAccount" required placeholder="e.g. 100000001" value={formData.sourceAccount} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
             </div>}

             {(requiresSourceAccount && requiresDestinationAccount) && <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
               <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '50%', color: 'var(--primary)' }}><ArrowRightLeft size={20} /></div>
             </div>}

             {requiresDestinationSite && <div style={{ gridColumn: 'span 1' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Chi nhánh đích</label>
               <select name="destinationSite" value={formData.destinationSite} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  {sites.map(s => <option key={s.key} value={s.key}>{s.name}</option>)}
                </select>
              </div>}
             {requiresDestinationAccount && <div style={{ gridColumn: 'span 1' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>{operationType === 'deposit' ? 'Tài khoản nhận tiền' : 'Tài khoản đích'}</label>
               <input name="destinationAccount" required placeholder="e.g. 200000001" value={formData.destinationAccount} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
             </div>}

            <div style={{ gridColumn: 'span 2' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Số tiền (VND)</label>
               <input name="amount" type="number" required placeholder="1000" min="1000" step="1000" value={formData.amount} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }} />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
               <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.5rem' }}>Nội dung</label>
               <input name="description" placeholder="Ghi chú giao dịch" value={formData.description} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)' }} />
             </div>

             <button type="submit" style={{ gridColumn: 'span 2', padding: '1rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, marginTop: '1rem' }}>
               Kiểm tra giao dịch
             </button>
          </form>
        </div>
      )}

      {step === 2 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ marginBottom: '2rem' }}>
            <ShieldCheck size={48} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
             <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Xác nhận {title.toLowerCase()}</h3>
             <p style={{ color: 'var(--text-muted)' }}>Kiểm tra kỹ thông tin trước khi điều phối giao dịch liên chi nhánh.</p>
          </div>

          <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', textAlign: 'left', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
               <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{requiresSourceAccount ? 'Nguồn' : 'Tài khoản nhận'}</p>
               <p style={{ fontWeight: 600 }}>{requiresSourceAccount ? formData.sourceAccount : formData.destinationAccount}</p>
               <p style={{ fontSize: '0.875rem' }}>{sites.find(s => s.key === formData.sourceSite)?.name}</p>
             </div>
              {(requiresDestinationSite || requiresDestinationAccount) && <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{requiresDestinationSite ? 'Đích' : (operationType === 'deposit' ? 'Tài khoản nhận' : 'Chi nhánh thao tác')}</p>
                <p style={{ fontWeight: 600 }}>{requiresDestinationAccount ? formData.destinationAccount : formData.sourceAccount}</p>
                <p style={{ fontSize: '0.875rem' }}>{sites.find(s => s.key === (requiresDestinationSite ? formData.destinationSite : formData.sourceSite))?.name}</p>
              </div>}
            <div style={{ gridColumn: 'span 2', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem', textAlign: 'center' }}>
               <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Số tiền chuyển</p>
               <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{parseInt(formData.amount).toLocaleString('vi-VN')} VND</p>
             </div>
           </div>

           <div style={{ display: 'flex', gap: '1rem' }}>
             <button onClick={() => setStep(1)} style={{ flex: 1, padding: '1rem', background: 'white', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600 }}>Quay lại</button>
             <button 
               onClick={handleConfirm} 
               disabled={loading}
               style={{ flex: 2, padding: '1rem', background: 'var(--secondary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
             >
               {loading ? <><Loader2 size={18} className="spin" /> Đang xử lý nghiệp vụ...</> : <><SendHorizontal size={18} /> Xác nhận và thực hiện</>}
             </button>
           </div>
           {error && <p style={{ color: 'var(--danger)', marginTop: '1rem', fontSize: '0.875rem' }}>{error}</p>}
        </div>
      )}

      {step === 3 && result && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <>
            <CheckCircle2 size={64} color="var(--secondary)" style={{ marginBottom: '1.5rem' }} />
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>{title} thành công</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{result.globalTxnId ? <>Mã giao dịch toàn cục: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>{result.globalTxnId}</span></> : <>Nghiệp vụ đã hoàn tất tại site {result.site}</>}</p>
            
            <div style={{ background: '#f0fdf4', border: '1px solid #dcfce7', padding: '1rem', borderRadius: '8px', textAlign: 'left', marginBottom: '2rem' }}>
              <p style={{ fontSize: '0.875rem', color: '#166534' }}><strong>Luồng điều phối:</strong></p>
              <p style={{ fontSize: '0.75rem', color: '#166534', fontFamily: 'var(--font-mono)', marginTop: '0.5rem' }}>
                {operationType === 'inter-branch-transfer' ? <>[INIT] {'->'} [PREPARED] {'->'} [COMMITTED]</> : <>[LOCK] {'->'} [UPDATE] {'->'} [COMPLETED]</>}
              </p>
            </div>
          </>
           
           <button onClick={resetForm} style={{ padding: '0.75rem 2rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600 }}>
             Thực hiện giao dịch khác
           </button>
        </div>
      )}

      {step !== 3 && error && (
        <div className="card" style={{ marginTop: '1rem', border: '1px solid #fecaca', background: '#fff1f2', color: '#9f1239' }}>
          <XCircle size={20} style={{ marginBottom: '0.5rem' }} />
          <p style={{ fontWeight: 600 }}>Giao dịch chưa thực hiện được</p>
          <p style={{ marginTop: '0.5rem' }}>{error}</p>
        </div>
      )}
      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Transfer;
