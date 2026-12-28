import {firebaseConfig,googleEnabled} from './firebase-config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, onAuthStateChanged, deleteUser, signOut, setPersistence, browserLocalPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const auth=getAuth(initializeApp(firebaseConfig));
const $=id=>document.getElementById(id);
const form=$('member-form');
let busy=false, mode='signin';
const destination=new URLSearchParams(location.search).get('next');
const next=destination==='/profile'?'/profile':'/members';
function status(message,isError=false){if($('auth-status')){$('auth-status').textContent=message;$('auth-status').classList.toggle('error',isError);}}
function setBusy(value){busy=value; document.querySelectorAll('[data-auth-action]').forEach(b=>b.disabled=value);}
const messages={'auth/invalid-credential':'Email or password is incorrect.','auth/email-already-in-use':'This email already has an account. Sign in or reset your password.','auth/weak-password':'Choose a password of at least 12 characters.','auth/password-does-not-meet-requirements':'Choose a password of at least 12 characters.','auth/popup-closed-by-user':'Google sign-in was cancelled. You can try again.','auth/too-many-requests':'Too many attempts. Please wait and try later.','auth/network-request-failed':'Network error. Check your connection and try again.'};
function error(e){status(messages[e.code]||'Could not complete the request. Please try again.',true);}
async function openSession(user){await user.reload();if(!user.emailVerified){status('Check your inbox to verify your email. After verification, sign in again or select “I have verified my email”.');$('verify-actions').hidden=false;return;}
 const idToken=await user.getIdToken(true); const r=await fetch('/api/auth/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
 if(!r.ok){status('A secure session could not be created. Please try again.',true);return;}location.replace(next);
}
async function run(action){if(busy)return;setBusy(true);try{await action();}catch(e){error(e);}finally{setBusy(false);}}
if(form){
 await setPersistence(auth,browserLocalPersistence);
 function setMode(nextMode){mode=nextMode; $('mode-signin').setAttribute('aria-pressed',String(mode==='signin'));$('mode-signup').setAttribute('aria-pressed',String(mode==='signup'));$('submit-auth').textContent=mode==='signup'?'Create free account':'Sign in';$('password').autocomplete=mode==='signup'?'new-password':'current-password';$('password').minLength=mode==='signup'?12:1;status('');}
 $('mode-signin').addEventListener('click',()=>setMode('signin'));$('mode-signup').addEventListener('click',()=>setMode('signup'));
 form.addEventListener('submit',e=>{e.preventDefault();run(async()=>{const email=$('email').value.trim(),pass=$('password').value;if(mode==='signup'){const u=(await createUserWithEmailAndPassword(auth,email,pass)).user;await sendEmailVerification(u);$('verify-actions').hidden=false;status('Account created. Check your inbox (including spam) and verify your email.');}else{const u=(await signInWithEmailAndPassword(auth,email,pass)).user;await openSession(u);}});});
 $('google-auth').hidden=!googleEnabled; $('google-auth').addEventListener('click',()=>run(async()=>{const u=(await signInWithPopup(auth,new GoogleAuthProvider())).user;await openSession(u);}));
 $('reset-password').addEventListener('click',()=>run(async()=>{const email=$('email').value.trim();if(!email||!$('email').checkValidity()){status('Enter your email address first.',true);return;}try{await sendPasswordResetEmail(auth,email);}catch(e){if(e.code!=='auth/user-not-found')throw e;}status('If an account exists, a password-reset email will arrive shortly.');}));
 $('verify-retry').addEventListener('click',()=>run(async()=>{if(auth.currentUser)await openSession(auth.currentUser);else status('Sign in again.');}));
 $('verify-resend').addEventListener('click',()=>run(async()=>{if(auth.currentUser){await sendEmailVerification(auth.currentUser);status('Verification email sent again.');}}));
 $('switch-account').addEventListener('click',()=>run(async()=>{await signOut(auth);$('verify-actions').hidden=true;status('You can now sign in with a different account.');}));
 onAuthStateChanged(auth,user=>{if(user&&!busy)run(()=>openSession(user));});
 setMode('signin');
}
const logout=$('member-logout');if(logout){logout.addEventListener('click',()=>run(async()=>{const r=await fetch('/api/auth/session',{method:'DELETE'});if(!r.ok)throw Error('Logout failed');await signOut(auth);location.replace('/login/');}));}

const removeAccount=$('delete-account');if(removeAccount){removeAccount.addEventListener('click',()=>run(async()=>{if(!confirm('Permanently delete your Digital Insights membership? This cannot be undone.'))return;const user=auth.currentUser;if(!user){status('Please sign in again.',true);return;}try{await deleteUser(user);await fetch('/api/auth/session',{method:'DELETE'});location.replace('/login/');}catch(e){if(e.code==='auth/requires-recent-login'){await fetch('/api/auth/session',{method:'DELETE'});await signOut(auth);location.replace('/login/');}else throw e;}}));}
