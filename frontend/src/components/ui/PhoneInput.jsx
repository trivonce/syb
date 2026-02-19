import { applyPhoneMask } from '../../lib/utils';

export default function PhoneInput({value,onChange,placeholder,hasError}){
  function handleChange(e){
    let digits=e.target.value.replace(/\D/g,"");
    if(!digits.startsWith("998")) digits="998"+digits.replace(/^998/,"");
    onChange(applyPhoneMask(digits));
  }
  return <input className={`wiz-input${hasError?" wiz-err-inp":""}`} placeholder={placeholder} value={value} onChange={handleChange} type="tel" inputMode="numeric"/>;
}
