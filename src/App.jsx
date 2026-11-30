import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { syncSessionUserContext } from "./api/httpClient";
import AppLayout from "./layouts/AppLayout";
import HomePage from "./features/home/pages/HomePage";
import PagePlaceholder from "./components/common/PagePlaceholder";
import ReceiptInbox from "./features/receipts/pages/ReceiptInbox";
import ReceiptSend from "./features/receipts/pages/ReceiptSend";
import ReceiptSent from "./features/receipts/pages/ReceiptSent";
import ReceiptView from "./features/receipts/pages/ReceiptView";
import ReceiptMovement from "./features/receipts/pages/ReceiptMovement";
import ReceiptClosed from "./features/receipts/pages/ReceiptClosed";
import ReceiptCreated from "./features/receipts/pages/ReceiptCreated";
import ReceiptBrowseDiarise from "./features/receipts/pages/ReceiptBrowseDiarise";
import FileCreate from "./features/files/pages/FileCreate";
import AdvanceSearch from "./features/advance-search/pages/AdvanceSearch";
import FilesCreated from "./features/files/pages/FilesCreated";
import FilesSend from "./features/files/pages/FilesSend";
import FilesSent from "./features/files/pages/FilesSent";
import FilesInbox from "./features/files/pages/FilesInbox";
import FileView from "./features/files/pages/FileView";
import FilesClosed from "./features/files/pages/FilesClosed";
import FilesPark from "./features/files/pages/FilesPark";
import FilesVolume from "./features/files/pages/FilesVolume"; 
import FilesPart from "./features/files/pages/FilesPart";
function App() {
  useEffect(() => {
    syncSessionUserContext();
    const handleFocus = () => {
      syncSessionUserContext();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  return (
  <Routes>
    <Route element={<AppLayout />}>
      {/* Home */}
      {/* <Route path="/" element={<Login />} /> */}
      <Route path="/" element={<HomePage />} />
      <Route path="/home" element={<HomePage />} />

      {/* Dashboard */}
      <Route path="/advance-search" element={<AdvanceSearch />} />

      {/* Receipts */}
      <Route path="/receipts/browse-diarise" element={<ReceiptBrowseDiarise />} />
      <Route path="/receipt_CreateNew" element={<ReceiptBrowseDiarise />} />

      <Route path="/receipts/inbox" element={<ReceiptInbox />} />
      <Route path="/receipt_inbox" element={<ReceiptInbox />} />

      <Route path="/receipts/created" element={<ReceiptCreated />} />
      <Route path="/receipt_created" element={<ReceiptCreated />} />

      <Route path="/receipts/send" element={<ReceiptSend />} />

      <Route path="/receipts/closed" element={<ReceiptClosed />} />
      <Route path="/receipt_closed" element={<ReceiptClosed />} />

      <Route path="/receipts/sent" element={<ReceiptSent />} />
      <Route path="/receipt_sent" element={<ReceiptSent />} />

      <Route path="/receipts/view/:id" element={<ReceiptView />} />

      <Route path="/receipts/view/:id/movement" element={<ReceiptMovement />} />

      {/* Files */}
      <Route path="/files_part" element={<FilesPart />} />
      <Route path="/files_volume" element={<FilesVolume />} />
      <Route path="/files/part" element={<FilesPart />} /> 
      
      <Route path="/files/volume" element={<FilesVolume />} />

      <Route path="/files/create" element={<FileCreate />} />
      <Route path="/files_CreateNew" element={<FileCreate />} />

      <Route path="/files/inbox" element={<FilesInbox />} />
      <Route path="/files_inbox" element={<FilesInbox />} />

      <Route path="/files/view/:id" element={<FileView />} />

      <Route path="/files/created" element={<FilesCreated />} />
      <Route path="/files_created" element={<FilesCreated />} />

      <Route path="/files/send" element={<FilesSend />} />

      <Route path="/files/sent" element={<FilesSent />} />
      <Route path="/files_sent" element={<FilesSent />} />

      <Route path="/files/closed" element={<FilesClosed />} />
      <Route path="/files_closed" element={<FilesClosed />} />

      <Route path="/files/park" element={<FilesPark />} />
      <Route path="/files_park" element={<FilesPark />} />


      {/* Other */}
      <Route path="/issue" element={<PagePlaceholder title="Issue" />} />

      <Route path="/settings" element={<PagePlaceholder title="Settings" />} />
    </Route>
  </Routes>
  );
}
export default App;

