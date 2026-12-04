import { create } from "zustand";
import { persist } from "zustand/middleware";
import { receiptInboxData } from "../data/receiptInboxData";
import { receiptCreatedData } from "../data/receiptCreatedData";
import { receiptClosedData } from "../data/receiptClosedData";
import { receiptSentData } from "../data/receiptSentData";
const formatDueDate = (value) => {
  if (!value)
    return "";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year} 12:00:00 AM` : value;
};
/* =====================================================

   DATE FORMATTER

\===================================================== */
const formatDateTime = (date) => {
  const pad = (value) => String(value).padStart(2, "0");
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  const period = hours >= 12
    ? "PM"
    : "AM";
  hours =
    hours % 12 || 12;
  return `${day}/${month}/${year} ${pad(hours)}:${minutes}:${seconds} ${period}`;
};
/* =====================================================

   STORE

\===================================================== */
export const useReceiptMockStore = create()(persist((set, get) => ({
  /* =================================================

     INITIAL DATA

  ================================================= */
  inboxReceipts: [
    ...receiptInboxData,
  ],
  createdReceipts: [
    ...receiptCreatedData,
  ],
  closedReceipts: [
    ...receiptClosedData,
  ],
  createdReceiptDetails: [],
  sentReceipts: [...receiptSentData],
  /* =================================================

     CREATE RECEIPT

  ================================================= */
  // 1011 START
  createReceipt: ({
    id: customId,
    receiptId,
    encryptedDocumentId,
    documentNo: customDocumentNo,
    receiptNo: customReceiptNo,
    compNo: customCompNo,
    subject,
    sender,
    remarks,
    pdfUrl,
    diaryDetails,
    contactDetails,
    categoryDetails,
  }) => {
    // 1011 END
    const state = get();
    /*

      Existing receipts ke Comp. No.

      collect karke next Comp. No.

      generate kar rahe hain.
      
      API ke baad backend ye value

      provide kar sakta hai.

    */
    const allCompNumbers = [
      ...state.inboxReceipts,
      ...state.createdReceipts,
      ...state.closedReceipts,
    ]
      .map((item) => Number(item.compNo))
      .filter((value) => !Number.isNaN(value));
    const nextCompNo = allCompNumbers.length > 0
      ? Math.max(...allCompNumbers) + 1
      : 1;
    // 1011 START
    const fallbackNumericId = Date.now();
    const id = customId || encryptedDocumentId || receiptId || fallbackNumericId;
    const year = new Date().getFullYear();
    const compNo = customCompNo ? String(customCompNo) : String(nextCompNo);
    const receiptNo =
      customReceiptNo ||
      receiptId ||
      `R${String(fallbackNumericId).slice(-15).padStart(15, "0")}`;
    const documentNo =
      customDocumentNo || customReceiptNo || `${compNo}/${year}/DTE-GEN`;
    // 1011 END
    /* =================================================

       CREATED TABLE DATA

    ================================================= */
    // 1011 START
    const newReceipt = {
      id,
      receiptId: receiptId || "",
      encryptedDocumentId: encryptedDocumentId || "",
      compNo,
      documentNo,
      receiptNo,
      subject,
      priority: "Normal",
      sender,
      sentBy: "",
      sentOn: "",
      readOn: "",
      dueOn: "",
      remarks,
    };
    // 1011 END
    /* =================================================

       RECEIPT VIEW DATA

    ================================================= */
    // 1011 START
    const newReceiptDetails = {
      id,
      receiptId: receiptId || "",
      encryptedDocumentId: encryptedDocumentId || "",
      compNo,
      documentNo,
      receiptNo,
      subject,
      pdfUrl,
      diaryDetails: {
        ...diaryDetails,
        subject,
      },
      contactDetails: {
        ...contactDetails,
      },
      categoryDetails: {
        ...categoryDetails,
        remarks,
      },
    };
    // 1011 END
    /* =================================================

       UPDATE STORE

    ================================================= */
    set((current) => ({
      createdReceipts: [
        newReceipt,
        ...current.createdReceipts,
      ],
      createdReceiptDetails: [
        newReceiptDetails,
        ...current.createdReceiptDetails,
      ],
    }));
    return newReceipt;
  },
  /* =================================================

     INBOX → CLOSED

  ================================================= */
  /* =================================================
     SEND RECEIPTS (MOCK; API READY)
  ================================================= */
  sendReceipts: (payload) => {
    const state = get();
    const allReceipts = [
      ...state.createdReceipts,
      ...state.inboxReceipts,
    ];
    const selected = allReceipts.filter((receipt) => payload.receiptIds.includes(receipt.id));
    if (selected.length === 0)
      return 0;
    const sentOn = formatDateTime(new Date());
    const dueOn = formatDueDate(payload.dueDate);
    const newSent = selected.map((receipt) => ({
      id: receipt.id,
      compNo: receipt.compNo,
      documentNo: receipt.documentNo,
      receiptNo: receipt.receiptNo,
      subject: receipt.subject,
      priority: payload.priority,
      sentTo: [payload.to, payload.branch].filter(Boolean).join(", "),
      sentOn,
      readOn: "",
      dueOn,
      remarks: payload.remarks,
    }));
    set((current) => ({
      sentReceipts: [
        ...newSent,
        ...current.sentReceipts.filter((existing) => !newSent.some((item) => item.id === existing.id)),
      ],
    }));
    return newSent.length;
  },
  markReceiptsClosed: ({ receiptIds, reason, remarks, closedBy, }) => {
    set((state) => {
      const receiptsToClose = state.inboxReceipts.filter((receipt) => receiptIds.includes(receipt.id));
      const closedOn = formatDateTime(new Date());
      const newClosedReceipts = receiptsToClose.map((receipt) => ({
        id: receipt.id,
        // 1211 START
        receiptId: receipt.receiptId || "",
        documentId: receipt.documentId || receipt.receiptId || "",
        encryptedDocumentId: receipt.encryptedDocumentId || "",
        locallyClosed: true,
        // 1211 END
        compNo: receipt.compNo,
        documentNo: receipt.documentNo,
        receiptNo: receipt.receiptNo,
        subject: receipt.subject,
        priority: receipt.priority,
        closedBy,
        closedOn,
        closedReason: reason,
        remarks,
      }));
      const remainingInbox = state.inboxReceipts.filter((receipt) => !receiptIds.includes(receipt.id));
      /*
      Duplicate protection

      */
      const existingClosed = state.closedReceipts.filter((receipt) => !receiptIds.includes(receipt.id));
      return {
        inboxReceipts: remainingInbox,
        closedReceipts: [
          ...newClosedReceipts,
          ...existingClosed,
        ],
      };
    });
  },
  /* =================================================

     CREATED → CLOSED

  ================================================= */
  markCreatedReceiptsClosed: ({ receiptIds, reason, remarks, closedBy, }) => {
    set((state) => {
      const receiptsToClose = state.createdReceipts.filter((receipt) => receiptIds.includes(receipt.id));
      const closedOn = formatDateTime(new Date());
      const newClosedReceipts = receiptsToClose.map((receipt) => ({
        id: receipt.id,
        // 1211 START
        receiptId: receipt.receiptId || "",
        documentId: receipt.documentId || receipt.receiptId || "",
        encryptedDocumentId: receipt.encryptedDocumentId || "",
        locallyClosed: true,
        // 1211 END
        compNo: receipt.compNo,
        documentNo: receipt.documentNo,
        receiptNo: receipt.receiptNo,
        subject: receipt.subject,
        priority: receipt.priority,
        closedBy,
        closedOn,
        closedReason: reason,
        remarks,
      }));
      const remainingCreated = state.createdReceipts.filter((receipt) => !receiptIds.includes(receipt.id));
      /*
      Closed hone ke baad generated
        receipt ki detail entry bhi
        Created detail store se remove
        kar denge.

      */
      const remainingCreatedDetails = state.createdReceiptDetails.filter((receipt) => !receiptIds.includes(receipt.id));
      /*
        Duplicate protection

      */
      const existingClosed = state.closedReceipts.filter((receipt) => !receiptIds.includes(receipt.id));
      return {
        createdReceipts: remainingCreated,
        createdReceiptDetails: remainingCreatedDetails,
        closedReceipts: [
          ...newClosedReceipts,
          ...existingClosed,
        ],
      };
    });
  },
  /* =================================================

     RESET MOCK DATA

  ================================================= */
  resetReceiptMockData: () => {
    set({
      inboxReceipts: [
        ...receiptInboxData,
      ],
      createdReceipts: [
        ...receiptCreatedData,
      ],
      closedReceipts: [
        ...receiptClosedData,
      ],
      createdReceiptDetails: [],
      sentReceipts: [...receiptSentData],
    });
  },
}), {
  /*
    v4 use kar rahe hain because
    createdReceiptDetails store me
    naya add hua hai.

    Isse old persisted structure ke
    saath conflict avoid hoga.
  */
  name: "efile-receipt-mock-store-v4",
  // 1011 START
  merge: (persistedState, currentState) => {
    if (!persistedState || typeof persistedState !== "object") {
      return currentState;
    }
    const repairReceiptEntry = (item) => {
      if (!item || typeof item !== "object" || !item.receiptId) {
        return item;
      }
      const fixedReceiptNo =
        item.receiptNo === item.documentNo ? item.receiptId : item.receiptNo;
      const docMatch = String(item.documentNo || "").match(/^(\d+)\//);
      const fixedCompNo = docMatch ? docMatch[1] : item.compNo;
      if (fixedReceiptNo === item.receiptNo && fixedCompNo === item.compNo) {
        return item;
      }
      return {
        ...item,
        compNo: fixedCompNo,
        receiptNo: fixedReceiptNo,
      };
    };

    return {
      ...currentState,
      ...persistedState,
      createdReceipts: Array.isArray(persistedState.createdReceipts)
        ? persistedState.createdReceipts.map(repairReceiptEntry)
        : currentState.createdReceipts,
      createdReceiptDetails: Array.isArray(persistedState.createdReceiptDetails)
        ? persistedState.createdReceiptDetails.map(repairReceiptEntry)
        : currentState.createdReceiptDetails,
    };
  },
  // 1011 END
}));
