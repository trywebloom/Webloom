import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, setPersistence, browserLocalPersistence, browserSessionPersistence,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
  sendEmailVerification, sendPasswordResetEmail, verifyPasswordResetCode,
  confirmPasswordReset, signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// Public Firebase web-app configuration. Security is enforced by Firebase Auth
// and the backend; never place Admin SDK credentials or service-role keys here.
const firebaseConfig = {
  apiKey: "AIzaSyB3dqxFNuQeLmeCbavhpWnIS45ZDmX9CLg",
  authDomain: "webloom-12176.firebaseapp.com",
  projectId: "webloom-12176",
  storageBucket: "webloom-12176.firebasestorage.app",
  messagingSenderId: "206863477946",
  appId: "1:206863477946:web:8a441b3d870cd76d4f6683"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const $ = (id) => document.getElementById(id);
const show = (type, title, message) => {
  const box = $("auth-alert");
  if (!box) { window.alert(message); return; }
  box.classList.remove("hidden","bg-accent-soft","border-light-primary","text-on-accent-soft","bg-ochre-soft","border-ochre","text-light-on-secondary-container");
  box.classList.add(...(type === "error" ? ["bg-accent-soft","border-light-primary","text-on-accent-soft"] : ["bg-ochre-soft","border-ochre","text-light-on-secondary-container"]));
  const icon=$("auth-alert-icon"), heading=$("auth-alert-title"), body=$("auth-alert-message");
  if(icon) icon.textContent=type==="error"?"error":"check_circle";
  if(heading) heading.textContent=title;
  if(body) body.textContent=message;
  box.scrollIntoView({behavior:"smooth",block:"nearest"});
};
const friendly = (e) => ({
  "auth/invalid-credential":"Email or password is incorrect.",
  "auth/email-already-in-use":"An account already exists with this email.",
  "auth/weak-password":"Choose a stronger password (at least 8 characters).",
  "auth/invalid-email":"Enter a valid email address.",
  "auth/too-many-requests":"Too many attempts. Please wait and try again.",
  "auth/network-request-failed":"Network error. Check your internet connection."
}[e.code] || e.message || "Something went wrong. Please try again.");
function guard(form, handler) {
  if(!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    await handler();
  }, true);
}
guard($("login-form"), async () => {
  const email=$("login-email").value.trim(), password=$("login-password").value;
  const button=$("login-submit-btn"), remember=$("login-remember")?.checked !== false;
  if(!email || !password) return show("error","Missing credentials","Enter your email address and password.");
  if(button) button.disabled=true;
  try {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
    const credential=await signInWithEmailAndPassword(auth,email,password);
    if(!credential.user.emailVerified) {
      await signOut(auth);
      return show("error","Verify your email","Open the verification link sent to your inbox, then sign in again.");
    }
    show("success","Signed in","Your account is verified. Opening your client workspace…");
    window.location.assign("../client_dashboard/index.html");
  } catch(e) { show("error","Sign-in failed",friendly(e)); }
  finally { if(button) button.disabled=false; }
});
guard($("register-form"), async () => {
  const name=$("reg-name").value.trim(), email=$("reg-email").value.trim();
  const password=$("reg-password").value, confirm=$("reg-confirm").value;
  const button=$("reg-submit-btn");
  if(!name || !email || !password) return show("error","Missing details","Complete all required fields.");
  if(password.length<8) return show("error","Password too short","Use at least 8 characters.");
  if(password!==confirm) return show("error","Passwords do not match","Check both password fields.");
  if(!$("reg-terms")?.checked) return show("error","Terms required","Please accept the Terms of Service and Privacy Policy.");
  if(button) button.disabled=true;
  try {
    const credential=await createUserWithEmailAndPassword(auth,email,password);
    await updateProfile(credential.user,{displayName:name});
    await sendEmailVerification(credential.user);
    await signOut(auth);
    show("success","Check your email","Your account has been created. Verify your email before signing in.");
  } catch(e) { show("error","Registration failed",friendly(e)); }
  finally { if(button) button.disabled=false; }
});
guard($("forgot-form"), async () => {
  const email=$("forgot-email").value.trim();
  if(!email) return show("error","Email required","Enter your registered email address.");
  try {
    await sendPasswordResetEmail(auth,email,{url:new URL("../login/login.html",location.href).href});
    show("success","Reset email sent","If an account exists for this address, Firebase has sent a password-reset link.");
  } catch(e) { show("error","Unable to send link",friendly(e)); }
});
guard($("reset-form"), async () => {
  const password=$("reset-password").value, confirm=$("reset-confirm").value;
  const code=new URLSearchParams(location.search).get("oobCode");
  if(!code) return show("error","Invalid reset link","Open the latest password-reset link from your email.");
  if(password.length<8 || password!==confirm) return show("error","Check your password","Use at least 8 characters and make both fields match.");
  try {
    await verifyPasswordResetCode(auth,code);
    await confirmPasswordReset(auth,code,password);
    show("success","Password updated","Your password has been changed. You can now sign in.");
    setTimeout(()=>location.assign("../login/login.html"),1800);
  } catch(e) { show("error","Reset failed",friendly(e)); }
});
for(const [buttonId,inputId] of [["toggle-login-password","login-password"],["toggle-reg-password","reg-password"],["toggle-reset-password","reset-password"],["toggle-reset-confirm","reset-confirm"]]){
  const b=$(buttonId), input=$(inputId);
  if(b && input) b.addEventListener("click",()=>{input.type=input.type==="password"?"text":"password"; const s=b.querySelector("span"); if(s)s.textContent=input.type==="password"?"visibility":"visibility_off";});
}
