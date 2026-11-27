import { redirect } from "next/navigation";

export default function HomePage() {
  // Redirect default root URL ("/") directly to the Tasks module ("/tasks")
  redirect("/tasks");
}
