type RouteAccessProps = {
  [key: string]: string[];
};

export const routeAccess: RouteAccessProps = {
  "/admin(.*)": ["admin"],
  "/patient(.*)": ["patient", "admin", "doctor", "nurse"],
  "/doctor(.*)": ["doctor"],
  "/staff(.*)": ["nurse", "lab_technician", "cashier"],
  "/record/users": ["admin"],
  "/record/doctors": ["admin", "doctor"],
  "/record/doctors(.*)": ["admin", "doctor"],
  "/record/staffs": ["admin", "doctor"],
  "/record/patients": ["admin", "doctor", "nurse"],
  "/record/appointments(.*)": ["admin", "doctor", "nurse", "patient", "lab_technician", "cashier"],
  "/record/medical-records(.*)": ["admin", "doctor", "nurse", "lab_technician"],
  "/record/billing(.*)": ["admin", "doctor", "cashier"],
  "/notifications(.*)": ["admin", "doctor", "nurse", "patient", "lab_technician", "cashier"],
  "/leave(.*)": ["admin", "doctor", "nurse", "lab_technician", "cashier"],
  "/profile(.*)": ["admin", "doctor", "nurse", "patient", "lab_technician", "cashier"],
  "/search(.*)": ["admin", "doctor", "nurse", "patient", "lab_technician", "cashier"],
  "/patient/registrations": ["patient"],
};

// import { createRouteMatcher } from "@clerk/nextjs/server";

// export const routeMatchers = {
//   admin: createRouteMatcher([
//     "/admin(.*)",
//     "/patient(.*)",
//     "/record/users",
//     "/record/doctors(.*)",
//     "/record/patients",
//     "/record/doctors",
//     "/record/staffs",
//     "/record/patients",
//   ]),
//   patient: createRouteMatcher(["/patient(.*)", "/patient/registrations"]),

//   doctor: createRouteMatcher([
//     "/doctor(.*)",
//     "/record/doctors(.*)",
//     "/record/patients",
//     "/patient(.*)",
//     "/record/staffs",
//     "/record/patients",
//   ]),
// };
