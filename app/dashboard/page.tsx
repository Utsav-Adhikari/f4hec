import Link from "next/link";
import DashboardShell from "./dashboard-shell";
import { getAdminProfile, getAdminSession } from "../../lib/admin-auth";
import {
  listNewsImages,
  readCmsContent,
} from "../../lib/cms";
import { redirect } from "next/navigation";
import {
  dashboardSignOut,
  saveAdminProfile,
  saveActivations,
  saveNews,
  saveQsoLogs,
  saveQsl,
  uploadActivationImage,
  uploadAdminProfileImage,
  uploadNewsImage,
  uploadQslImage,
} from "./actions";

export default async function DashboardPage({
  initialSection = "activations",
}: {
  initialSection?: "activations" | "qso";
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect(
      initialSection === "qso"
        ? "/login?next=/dashboard/manage-qso-logs"
        : "/login?next=/dashboard",
    );
  }

  const adminProfile = await getAdminProfile();
  const content = await readCmsContent();
  const newsImages = await listNewsImages();

  return (
    <>
      <header className="dashboard-topbar">
        <Link className="brand" href="/" aria-label="F4HEC home">
          <span className="brand-copy">
            <strong>F4HEC</strong>
            <span>FREDERIC</span>
          </span>
        </Link>
        <nav className="dashboard-topnav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/profile">Profile</Link>
          <Link href="/activations">DX Activations</Link>
          <Link href="/news">News</Link>
          <Link href="/qsl-gallery">QSL</Link>
          <Link aria-current="page" href="/dashboard/manage-dxnations">Dashboard</Link>
          <form action={dashboardSignOut}>
            <button type="submit">Logout</button>
          </form>
          <Link aria-label="Search news" className="dashboard-topnav-search" href="/news">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 5 5" />
            </svg>
          </Link>
        </nav>
      </header>
      <main className="dashboard-page">
        <DashboardShell
          userEmail={session.email}
          userName={adminProfile.name}
          userAvatar={adminProfile.avatar}
          saveAdminProfileAction={saveAdminProfile}
          uploadAdminProfileImageAction={uploadAdminProfileImage}
          initialActiveName={initialSection}
          qsoLogs={content.qsoLogs.records}
          saveQsoLogsAction={saveQsoLogs}
          newsImages={newsImages}
          uploadNewsImageAction={uploadNewsImage}
          uploadActivationImageAction={uploadActivationImage}
          uploadQslImageAction={uploadQslImage}
          sections={[
            { title: "DX Activations", name: "activations", value: content.activations, action: saveActivations },
            { title: "News", name: "news", value: content.news, action: saveNews },
            { title: "QSL", name: "qsl", value: content.qsl, action: saveQsl },
          ]}
        />
      </main>
    </>
  );
}
