const { createClient } = require("@supabase/supabase-js");

const url = "https://bxqjagfcostfbglwtmgw.supabase.co";
const key = "sb_publishable_UzoT2-yIdgVqeQFgjTI_5Q_ZE1EZPM8";
const supabase = createClient(url, key);

async function testAuth() {
  const email = "demo.student1@ayush-demo.in";
  const password = "Demo@12345";

  console.log("Attempting sign-in for:", email);
  let res = await supabase.auth.signInWithPassword({ email, password });
  console.log("Sign-in initial result:", res.error ? res.error.message : "SUCCESS!");

  if (res.error) {
    console.log("Attempting signUp for:", email);
    const signUpRes = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: "Aarav Sharma",
          role: "student",
        },
      },
    });
    console.log("SignUp error:", signUpRes.error ? signUpRes.error.message : "None");
    console.log("SignUp user:", signUpRes.data?.user?.id);
    console.log("SignUp session:", !!signUpRes.data?.session);

    console.log("Retrying sign-in for:", email);
    const retryRes = await supabase.auth.signInWithPassword({ email, password });
    console.log("Sign-in retry result:", retryRes.error ? retryRes.error.message : "SUCCESS!");
    if (retryRes.data?.user) {
      console.log("User ID:", retryRes.data.user.id);
    }
  }
}

testAuth().catch(console.error);
