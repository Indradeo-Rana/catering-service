// --- DEBUG: Script loaded ---
console.log("[auth.js] Script loaded and running...");

import {auth,db, app} from "./firebase-config.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// --- DEBUG: DOM loaded ---
document.addEventListener("DOMContentLoaded", () => {
  console.log("[auth.js] DOMContentLoaded event fired");

  //  SIGNUP LOGIC (only on signup page)
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    console.log("[auth.js] Found signupForm element");
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      console.log("[auth.js] Signup form submitted");

      const fullName = document.getElementById("fName")?.value.trim();
      const email = document.getElementById("rEmail")?.value.trim();
      const password = document.getElementById("rPassword")?.value;
      const role = document.getElementById("role")?.value;

      console.log("[auth.js] Input Values:", { fullName, email, password, role });

      if (!fullName || !email || !password || !role) {
        console.error("[auth.js] Validation failed: Missing fields");
        document.getElementById("signupMessage").textContent = "Please fill in all fields.";
        return;
      }

      try {
        console.log("[auth.js] Creating Firebase Auth account...");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        console.log("[auth.js] Firebase account created:", user.uid);

        console.log("[auth.js] Saving user data in Firestore /users...");
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          fullName,
          email,
          role
        });
        console.log("[auth.js] User data saved in /users");

        if (role === "admin") {
          console.log("[auth.js] Saving user in /admin collection...");
          await setDoc(doc(db, "admin", user.uid), {
            uid: user.uid,
            fullName,
            email
          });
          console.log("[auth.js] Admin data saved");
        } else if (role === "user") {
          console.log("[auth.js] Saving user in /user collection...");
          await setDoc(doc(db, "user", user.uid), {
            uid: user.uid,
            fullName,
            email
          });
          console.log("[auth.js] User data saved in /user collection");
        }

        console.log("[auth.js] Registration successful, redirecting...");
        document.getElementById("signupMessage").textContent = "Registration successful! Please log in.";
        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);

      } catch (error) {
        console.error("[auth.js] Signup Error:", error.code, error.message);
        document.getElementById("signupMessage").textContent = "Signup failed: " + error.message;
      }
    });
  } else {
    console.warn("[auth.js] signupForm element not found on this page");
  }

  //  LOGIN LOGIC (only on login page)
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    console.log("[auth.js] Found loginForm element");
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      console.log("[auth.js] Login form submitted");

      const email = document.getElementById("email")?.value.trim();
      const password = document.getElementById("password")?.value;

      console.log("[auth.js] Login Input Values:", { email, password });

      if (!email || !password) {
        document.getElementById("loginMessage").textContent = "Please enter email and password.";
        return;
      }

      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        console.log("[auth.js] User signed in:", user.uid);

        //  Get user role from `/users`
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const role = userData.role;
          console.log("[auth.js] User role:", role);
          console.log("[auth.js] User data:", userData);
          
          // Store user data in localStorage for admin dashboard
          localStorage.setItem('adminUser', JSON.stringify({
            uid: user.uid,
            email: user.email,
            name: userData.fullName,
            role: role
          }));
          
          console.log("[auth.js] About to redirect with role:", role);
          
          // Add a small delay to ensure auth state is properly set
          setTimeout(() => {
            // Direct redirect for admin
            if (role === "admin") {
              console.log("[auth.js] Admin detected - redirecting to dashboard");
              window.location.href = "/public/admin/dashboard.html";
            } else if (role === "user") {
              console.log("[auth.js] User detected - redirecting to user dashboard");
              window.location.href = "/public/user/dashboard.html";
            } else {
              console.log("[auth.js] Unknown role - redirecting to home");
              window.location.href = "/public/index.html";
            }
          }, 500); // Small delay to ensure auth state propagation
          
        } else {
          document.getElementById("loginMessage").textContent = "User data not found in database.";
        }

      } catch (error) {
        console.error("[auth.js] Login Error:", error.message);
        document.getElementById("loginMessage").textContent = "Login failed: " + error.message;
      }
    });
  } else {
    console.warn("[auth.js] loginForm element not found on this page");
  }
});

// --- DEBUG: End of auth.js ---
console.log("[auth.js] End of file reached");

//  Role-based redirection
function redirectToDashboard(role) {
  console.log("[auth.js] Redirecting user with role:", role);
  if (role === "admin") {
    console.log("[auth.js] Redirecting to admin dashboard");
    window.location.href = "admin/dashboard.html";
  } else if (role === "user") {
    console.log("[auth.js] Redirecting to user dashboard");
    window.location.href = "user/dashboard.html";
  } else {
    console.log("[auth.js] Redirecting to home page");
    window.location.href = "index.html";
  }
}