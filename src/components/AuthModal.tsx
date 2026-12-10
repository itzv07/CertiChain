import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, AccountStatus } from '../types';
import { 
  X, Lock, Mail, UserCheck, Building2, GraduationCap, 
  Briefcase, ShieldCheck, AlertCircle, CheckCircle2, Sparkles, Key 
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { 
    currentUser, users, loginUser, loginWithGoogle, registerUser, logoutUser, 
    setCurrentUserById, institutions 
  } = useApp();

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [selectedRole, setSelectedRole] = useState<UserRole>('STUDENT');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Student specific
  const [selectedInstituteId, setSelectedInstituteId] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [degree, setDegree] = useState('BACHELOR OF TECHNOLOGY');
  const [department, setDepartment] = useState('Artificial Intelligence & Machine Learning');
  const [cgpa, setCgpa] = useState('9.2 / 10.0');
  const [yearOfPassing, setYearOfPassing] = useState('2026');

  // Institution specific
  const [institutionName, setInstitutionName] = useState('');
  const [accreditationNo, setAccreditationNo] = useState('');
  const [category, setCategory] = useState<'University' | 'College' | 'Certification Body' | 'Government Authority'>('University');

  // Company specific
  const [companyName, setCompanyName] = useState('');
  const [companyRegNo, setCompanyRegNo] = useState('');
  const [industry, setIndustry] = useState('Information Technology');

  // Admin secret
  const [adminSecretKey, setAdminSecretKey] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const verifiedInstitutions = institutions.filter(i => i.status === 'VERIFIED');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const user = await loginUser(email, password);
      if (user) {
        setSuccessMsg(`Welcome back, ${user.name}! Authenticated as ${user.role}.`);
        setTimeout(() => {
          setIsLoading(false);
          onClose();
        }, 800);
      } else {
        setIsLoading(false);
        setErrorMsg('User not found with this email. Please check credentials or register a new account.');
      }
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Login failed.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name || !email) {
      setErrorMsg('Please enter your full name and official email address.');
      return;
    }

    if (selectedRole === 'STUDENT' && !selectedInstituteId) {
      setErrorMsg('Please select your present university / institution.');
      return;
    }

    if (selectedRole === 'ADMIN' && adminSecretKey !== 'certichain2026') {
      setErrorMsg('Invalid Master Admin Secret Key. Please enter correct credentials.');
      return;
    }

    setIsLoading(true);

    try {
      const selectedInstObj = institutions.find(i => i.id === selectedInstituteId);

      const newUser = await registerUser({
        name,
        email,
        password: password || undefined,
        role: selectedRole,
        institutionId: selectedRole === 'STUDENT' ? selectedInstituteId : undefined,
        institutionName: selectedRole === 'STUDENT' ? selectedInstObj?.name : (selectedRole === 'INSTITUTION' ? institutionName : undefined),
        registerNumber: selectedRole === 'STUDENT' ? registerNumber : undefined,
        degree: selectedRole === 'STUDENT' ? degree : undefined,
        department: selectedRole === 'STUDENT' ? department : undefined,
        cgpa: selectedRole === 'STUDENT' ? cgpa : undefined,
        yearOfPassing: selectedRole === 'STUDENT' ? yearOfPassing : undefined,
        companyName: selectedRole === 'COMPANY' ? companyName : undefined,
        companyRegNo: selectedRole === 'COMPANY' ? companyRegNo : undefined,
        industry: selectedRole === 'COMPANY' ? industry : undefined,
        accreditationNo: selectedRole === 'INSTITUTION' ? accreditationNo : undefined,
        category: selectedRole === 'INSTITUTION' ? category : undefined,
      });

      setIsLoading(false);

      if (newUser.accountStatus === 'PENDING_INSTITUTE_APPROVAL') {
        setSuccessMsg(`Registration successful! Your profile was sent to ${selectedInstObj?.name || 'your university'} for approval.`);
      } else if (newUser.accountStatus === 'PENDING_NETWORK_APPROVAL') {
        setSuccessMsg('Institution registration submitted! Pending peer voting consensus from network universities.');
      } else if (newUser.accountStatus === 'PENDING_ADMIN_APPROVAL') {
        setSuccessMsg('Company Verifier registration submitted! Pending Global Admin authorization.');
      } else if (selectedRole === 'PUBLIC_VERIFIER') {
        setSuccessMsg('Logged in as Public Verifier! You get 1 free verification per week.');
      } else {
        setSuccessMsg('Registration complete! Account authorized.');
      }

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-[#09090b] border border-stone-800 rounded-xl shadow-2xl overflow-hidden font-sans text-stone-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-[#0d0d10]">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h2 className="font-mono font-bold text-sm tracking-wide text-stone-100">
              CertiChain Auth Portal (5-Role Verification Network)
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded text-stone-400 hover:text-white hover:bg-stone-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          
          {/* Current Active Account Card */}
          {currentUser && (
            <div className="mb-6 p-4 rounded-lg bg-stone-900/90 border border-stone-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-stone-400 tracking-wider">Logged In Account</span>
                <p className="font-mono text-sm font-bold text-stone-100">{currentUser.name}</p>
                <div className="flex items-center space-x-2 text-xs text-stone-400 mt-0.5">
                  <span className="text-emerald-400 font-mono font-bold">{currentUser.role}</span>
                  <span>•</span>
                  <span>{currentUser.email}</span>
                </div>
                <div className="mt-2 flex items-center space-x-2">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    currentUser.accountStatus === 'APPROVED' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  }`}>
                    STATUS: {currentUser.accountStatus}
                  </span>
                </div>
              </div>

              <button
                onClick={logoutUser}
                className="px-3 py-1.5 rounded text-xs font-mono bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-all"
              >
                Sign Out
              </button>
            </div>
          )}

          {/* Mode Switcher */}
          <div className="flex border-b border-stone-800 mb-6 font-mono text-xs">
            <button
              onClick={() => { setMode('LOGIN'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`pb-2.5 px-4 font-bold transition-all border-b-2 ${
                mode === 'LOGIN' 
                  ? 'border-emerald-400 text-emerald-400' 
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              [LOG IN TO ACCOUNT]
            </button>
            <button
              onClick={() => { setMode('REGISTER'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`pb-2.5 px-4 font-bold transition-all border-b-2 ${
                mode === 'REGISTER' 
                  ? 'border-emerald-400 text-emerald-400' 
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              [CREATE NEW ACCOUNT]
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'LOGIN' ? (
            <div>
              {/* Firebase Google Sign-In */}
              <div className="mb-4">
                <button
                  type="button"
                  onClick={async () => {
                    setErrorMsg('');
                    setIsLoading(true);
                    try {
                      const u = await loginWithGoogle();
                      if (u) {
                        setSuccessMsg(`Signed in via Google as ${u.name}`);
                        setTimeout(() => { setIsLoading(false); onClose(); }, 700);
                      } else {
                        setIsLoading(false);
                      }
                    } catch (err: any) {
                      setIsLoading(false);
                      setErrorMsg(err.message || 'Google sign-in failed.');
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-100 text-xs font-mono font-bold transition-all flex items-center justify-center space-x-2"
                >
                  <span>[SIGN IN WITH GOOGLE (FIREBASE AUTH)]</span>
                </button>
              </div>

              {/* Quick Preset Accounts Selector for fast demo */}
              <div className="mb-6 p-3 rounded bg-stone-900/60 border border-stone-800">
                <p className="text-[11px] font-mono text-stone-400 mb-2 uppercase">Quick Switch Existing Test Accounts:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => {
                        setCurrentUserById(u.id);
                        setSuccessMsg(`Switched to ${u.name} (${u.role})`);
                      }}
                      className={`text-left p-2 rounded border text-xs font-mono transition-all ${
                        currentUser?.id === u.id
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold'
                          : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{u.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-stone-800 text-stone-400">{u.role}</span>
                      </div>
                      <p className="text-[10px] text-stone-400 truncate mt-0.5">{u.email}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-stone-300 mb-1">Official Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. venkatesherla21@gmail.com"
                      className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 pl-9 text-xs font-mono text-stone-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-stone-300 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-500 absolute left-3 top-3" />
                    <input 
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 pl-9 text-xs font-mono text-stone-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all flex items-center justify-center space-x-2"
                >
                  {isLoading ? <span>Authenticating...</span> : <span>Log In to CertiChain</span>}
                </button>
              </form>
            </div>
          ) : (
            /* Registration Flow */
            <div>
              {/* Role Picker */}
              <div className="mb-6">
                <label className="block text-xs font-mono text-stone-300 mb-2 uppercase">Select Role Type:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('STUDENT')}
                    className={`p-3 rounded border text-left transition-all ${
                      selectedRole === 'STUDENT'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <GraduationCap className="w-4 h-4" />
                      <span>STUDENT</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1 font-normal">Needs institute approval</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('INSTITUTION')}
                    className={`p-3 rounded border text-left transition-all ${
                      selectedRole === 'INSTITUTION'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Building2 className="w-4 h-4" />
                      <span>INSTITUTION</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1 font-normal">Needs peer consensus</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('COMPANY')}
                    className={`p-3 rounded border text-left transition-all ${
                      selectedRole === 'COMPANY'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Briefcase className="w-4 h-4" />
                      <span>COMPANY</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1 font-normal">Needs admin approval</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('PUBLIC_VERIFIER')}
                    className={`p-3 rounded border text-left transition-all ${
                      selectedRole === 'PUBLIC_VERIFIER'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>PUBLIC GUEST</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1 font-normal">1 check / week limit</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('ADMIN')}
                    className={`p-3 rounded border text-left transition-all ${
                      selectedRole === 'ADMIN'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Key className="w-4 h-4" />
                      <span>GLOBAL ADMIN</span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1 font-normal">Requires secret key</p>
                  </button>
                </div>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-stone-300 mb-1">Full Name / Org Name</label>
                    <input 
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Erla Venkatesh / Infosys / PBR VITS"
                      className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-xs font-mono text-stone-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-stone-300 mb-1">Official Email Address</label>
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="e.g. venkatesherla21@gmail.com"
                      className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-xs font-mono text-stone-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Role Specific Fields */}
                {selectedRole === 'STUDENT' && (
                  <div className="p-4 rounded bg-stone-900/60 border border-stone-800 space-y-3 font-mono text-xs">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase">Student Registration Details:</p>

                    <div>
                      <label className="block text-stone-300 mb-1">Select Present Institute *</label>
                      <select
                        required
                        value={selectedInstituteId}
                        onChange={e => setSelectedInstituteId(e.target.value)}
                        className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="">-- Choose Present University / Institute --</option>
                        {verifiedInstitutions.map(inst => (
                          <option key={inst.id} value={inst.id}>{inst.name} ({inst.code})</option>
                        ))}
                      </select>
                      <p className="text-[10px] text-stone-400 mt-1">
                        * Upon registration, your profile is routed to this university's admin portal to be approved into the database before you can access certificates.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-stone-300 mb-1">Register / Roll Number</label>
                        <input 
                          type="text"
                          required
                          value={registerNumber}
                          onChange={e => setRegisterNumber(e.target.value)}
                          placeholder="e.g. 2273A39008"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-stone-300 mb-1">Degree Title</label>
                        <input 
                          type="text"
                          required
                          value={degree}
                          onChange={e => setDegree(e.target.value)}
                          placeholder="e.g. BACHELOR OF TECHNOLOGY"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-stone-300 mb-1">Department / Stream</label>
                        <input 
                          type="text"
                          required
                          value={department}
                          onChange={e => setDepartment(e.target.value)}
                          placeholder="e.g. AI & Machine Learning"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-stone-300 mb-1">CGPA / Score</label>
                        <input 
                          type="text"
                          required
                          value={cgpa}
                          onChange={e => setCgpa(e.target.value)}
                          placeholder="e.g. 9.45 / 10.0"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {selectedRole === 'INSTITUTION' && (
                  <div className="p-4 rounded bg-stone-900/60 border border-stone-800 space-y-3 font-mono text-xs">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase">University / Issuer Onboarding Details:</p>
                    
                    <div>
                      <label className="block text-stone-300 mb-1">University / Institute Full Name</label>
                      <input 
                        type="text"
                        required
                        value={institutionName}
                        onChange={e => setInstitutionName(e.target.value)}
                        placeholder="e.g. Stanford University / Visvodaya"
                        className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-stone-300 mb-1">Accreditation / Government Code</label>
                        <input 
                          type="text"
                          required
                          value={accreditationNo}
                          onChange={e => setAccreditationNo(e.target.value)}
                          placeholder="e.g. NAAC-A-GRADE-2026"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-stone-300 mb-1">Category</label>
                        <select
                          value={category}
                          onChange={e => setCategory(e.target.value as any)}
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="University">University</option>
                          <option value="College">College</option>
                          <option value="Certification Body">Certification Body</option>
                          <option value="Government Authority">Government Authority</option>
                        </select>
                      </div>
                    </div>

                    <p className="text-[10px] text-amber-400 mt-1">
                      ⚠️ Note: To maintain network trust, new issuing institutions require peer consensus votes from existing verified universities before minting rights are granted.
                    </p>
                  </div>
                )}

                {selectedRole === 'COMPANY' && (
                  <div className="p-4 rounded bg-stone-900/60 border border-stone-800 space-y-3 font-mono text-xs">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase">Company / Verifier Recruiter Details:</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-stone-300 mb-1">Company Name</label>
                        <input 
                          type="text"
                          required
                          value={companyName}
                          onChange={e => setCompanyName(e.target.value)}
                          placeholder="e.g. INFOSYS / Google / Microsoft"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="block text-stone-300 mb-1">Corporate Reg Number</label>
                        <input 
                          type="text"
                          required
                          value={companyRegNo}
                          onChange={e => setCompanyRegNo(e.target.value)}
                          placeholder="e.g. INF-REG-2026"
                          className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <p className="text-[10px] text-stone-400">
                      * Enterprise Verifier accounts require Admin approval to verify candidate applications with full cryptographic reports.
                    </p>
                  </div>
                )}

                {selectedRole === 'ADMIN' && (
                  <div className="p-4 rounded bg-stone-900/60 border border-stone-800 space-y-3 font-mono text-xs">
                    <p className="text-[11px] font-bold text-emerald-400 uppercase">Master Admin Security Check:</p>
                    <div>
                      <label className="block text-stone-300 mb-1">Admin Passkey</label>
                      <input 
                        type="password"
                        required
                        value={adminSecretKey}
                        onChange={e => setAdminSecretKey(e.target.value)}
                        placeholder="Enter master admin key (default: certichain2026)"
                        className="w-full bg-stone-900 border border-stone-800 rounded px-3 py-2 text-stone-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-mono font-bold text-xs transition-all flex items-center justify-center space-x-2"
                >
                  {isLoading ? <span>Registering Profile...</span> : <span>Register & Submit Profile</span>}
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
