import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Upload, CheckCircle2, AlertCircle } from 'lucide-react';

export default function DriverProfilePage() {
  const { driver, refresh } = useAuth();
  const [form, setForm] = useState({ license_number:'', nrc_number:'', car_make:'', car_model:'', car_plate:'', car_color:'' });
  const [carImage, setCarImage] = useState<File|null>(null);
  const [licenseImage, setLicenseImage] = useState<File|null>(null);
  const [nrcImage, setNrcImage] = useState<File|null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{type:'ok'|'err';text:string}|null>(null);

  useEffect(()=>{ if (driver) {
    setForm({ license_number:driver.license_number||'', nrc_number:driver.nrc_number||'', car_make:driver.car_make||'', car_model:driver.car_model||'', car_plate:driver.car_plate||'', car_color:driver.car_color||'' });
  }}, [driver]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (!driver && (!carImage || !licenseImage || !nrcImage)) return setMsg({type:'err', text:'Car image, license image, and NRC image are required.'});
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v])=>fd.append(k, v));
      if (carImage) fd.append('car_image', carImage);
      if (licenseImage) fd.append('license_image', licenseImage);
      if (nrcImage) fd.append('nrc_image', nrcImage);
      await api.registerDriver(fd);
      await refresh();
      setMsg({type:'ok', text:'Details submitted. Your profile is pending admin approval.'});
    } catch(e:any) { setMsg({type:'err', text:e.message}); }
    finally { setBusy(false); }
  };

  const statusColor: any = { pending:'bg-amber-100 text-amber-800', approved:'bg-emerald-100 text-emerald-800', rejected:'bg-red-100 text-red-700' };

  return <AppShell title="Driver profile">
    <div className="grid gap-6 lg:grid-cols-[1fr_.9fr]">
      <section className="rounded-2xl border border-[#e6e0d3] bg-white p-6 shadow-sm">
        <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Driver onboarding</p>
        <h2 className="mt-1 font-display text-2xl font-bold">Vehicle & identity details</h2>
        <p className="mt-2 text-sm text-[#6a7880]">Provide your driver's license, NRC, and car image. Admin must approve before you can accept rides.</p>

        {msg && <div className={`mt-4 rounded-xl border px-4 py-3 text-sm flex gap-2 ${msg.type==='ok'?'bg-emerald-50 border-emerald-200 text-emerald-800':'bg-red-50 border-red-200 text-red-700'}`}>{msg.type==='ok'?<CheckCircle2 size={18}/>:<AlertCircle size={18}/>}<span>{msg.text}</span></div>}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Driver license number</span><input required value={form.license_number} onChange={e=>setForm({...form,license_number:e.target.value})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">NRC number</span><input required value={form.nrc_number} onChange={e=>setForm({...form,nrc_number:e.target.value})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Car make</span><input required value={form.car_make} onChange={e=>setForm({...form,car_make:e.target.value})} placeholder="Toyota" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Car model</span><input required value={form.car_model} onChange={e=>setForm({...form,car_model:e.target.value})} placeholder="Corolla" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Plate number</span><input required value={form.car_plate} onChange={e=>setForm({...form,car_plate:e.target.value})} placeholder="ALB 1234" className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>
          </div>
          <label className="block max-w-xs"><span className="mb-1.5 block text-xs font-bold text-[#51606a]">Car color (optional)</span><input value={form.car_color} onChange={e=>setForm({...form,car_color:e.target.value})} className="h-11 w-full rounded-xl border border-[#ddd6c8] bg-[#fbfaf7] px-4 text-sm outline-none focus:ring-2 focus:ring-[#1a8a82]/30" /></label>

          <div className="grid gap-4 sm:grid-cols-3">
            {[{label:'Car image',file:carImage,set:setCarImage,req:!driver},{label:'License image',file:licenseImage,set:setLicenseImage,req:!driver},{label:'NRC image',file:nrcImage,set:setNrcImage,req:!driver}].map(f => (
              <label key={f.label} className="block">
                <span className="mb-1.5 block text-xs font-bold text-[#51606a]">{f.label}{f.req?' *':''}</span>
                <div className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#cfc7b7] bg-[#fbfaf7] px-3 text-center hover:bg-[#f7f4ec]">
                  <Upload size={18} className="text-[#7a868d]"/>
                  <span className="mt-2 text-[11px] text-[#6a7880] line-clamp-2">{f.file ? f.file.name : 'Click to upload'}</span>
                  <input type="file" accept="image/*,.pdf" className="hidden" onChange={e=>f.set(e.target.files?.[0]||null)} />
                </div>
              </label>
            ))}
          </div>

          <button disabled={busy} className="rounded-xl bg-[#1a8a82] px-5 py-3 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60">{busy?'Submitting...':(driver?'Update & resubmit':'Submit for approval')}</button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="rounded-2xl border border-[#e6e0d3] bg-white p-6 shadow-sm">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-[#1a8a82] font-bold">Approval status</p>
          {driver ? (
            <div className="mt-4">
              <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusColor[driver.approval_status]||'bg-gray-100'}`}>{driver.approval_status}</span>
              {driver.approval_note && <p className="mt-3 text-sm text-[#6a7880]">Note: {driver.approval_note}</p>}
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-[#efeae0] pb-2"><span className="text-[#6a7880]">License</span><span className="font-semibold">{driver.license_number}</span></div>
                <div className="flex justify-between border-b border-[#efeae0] pb-2"><span className="text-[#6a7880]">NRC</span><span className="font-semibold">{driver.nrc_number}</span></div>
                <div className="flex justify-between border-b border-[#efeae0] pb-2"><span className="text-[#6a7880]">Vehicle</span><span className="font-semibold">{driver.car_make} {driver.car_model} ({driver.car_plate})</span></div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2">
                {[{label:'Car',src:driver.car_image_path},{label:'License',src:driver.license_image_path},{label:'NRC',src:driver.nrc_image_path}].map(img => (
                  <a key={img.label} href={img.src||'#'} target="_blank" rel="noreferrer" className="block rounded-xl border border-[#ece7da] bg-[#faf8f3] p-2 text-center hover:bg-[#f3efe6]">
                    {img.src ? <img src={img.src} alt={img.label} className="h-20 w-full rounded-lg object-cover" /> : <div className="h-20 grid place-items-center text-xs text-[#8a949a]">No file</div>}
                    <p className="mt-2 text-[11px] font-semibold text-[#51606a]">{img.label}</p>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#6a7880]">No driver profile submitted yet. Fill the form to request approval.</p>
          )}
        </div>
        <div className="rounded-2xl bg-[#1b3140] p-5 text-[#f7f3e9]">
          <p className="font-display text-lg font-bold">How approval works</p>
          <ul className="mt-3 space-y-2 text-sm text-white/70 list-disc pl-5">
            <li>Submit license number, NRC, and car details.</li>
            <li>Upload clear images/PDFs of your license, NRC, and car.</li>
            <li>Admin reviews and approves or rejects.</li>
            <li>Once approved, you can accept and complete rides.</li>
          </ul>
        </div>
      </section>
    </div>
  </AppShell>;
}
