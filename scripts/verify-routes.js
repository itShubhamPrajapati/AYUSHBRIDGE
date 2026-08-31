const http = require("http");

const routes = [
  "/dashboard/student/portfolio",
  "/portfolio/sec_port_a9f18e24c7b843d19024fbc87e1a3b56",
  "/dashboard/student",
  "/dashboard/faculty/opportunities",
  "/dashboard/faculty/opportunities/aaaaaaaa-0000-0000-0000-000000000001",
  "/dashboard/industry/collaboration",
  "/dashboard/industry/collaboration/new",
  "/dashboard/industry/collaboration/aaaaaaaa-0000-0000-0000-000000000001/applicants",
  "/dashboard/institution/collaboration",
  "/dashboard/institution/collaboration/new",
  "/dashboard/faculty",
  "/dashboard/industry",
  "/dashboard/industry/opportunities",
  "/dashboard/industry/opportunities/33333333-0000-0000-0000-000000000001/candidates",
  "/dashboard/industry/recruitment",
  "/dashboard/institution/analytics",
  "/dashboard/student/internships",
  "/dashboard/industry/internships",
  "/dashboard/institution/integrations",
  "/dashboard/admin/analytics",
];

async function checkRoute(path) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:3000${path}`, (res) => {
      resolve({ path, status: res.statusCode });
    });
    req.on("error", (err) => {
      resolve({ path, status: "ERR: " + err.message });
    });
  });
}

async function run() {
  console.log("Testing HTTP Route Statuses on localhost:3000...");
  for (const r of routes) {
    const res = await checkRoute(r);
    console.log(`- ${res.path} => ${res.status}`);
  }
}

run();
