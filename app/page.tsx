"use client";

import { useState } from "react";
import * as XLSX from "xlsx";

type Category = "VN" | "Asia" | "India" | "Europe";

type Guest = {
  guest: string;
  pax: number;
  category: Category;
};

const VN_NAMES = [
  "nguyen",
  "tran",
  "le",
  "pham",
  "vo",
  "vu",
  "do",
  "dang",
  "bui",
  "hoang",
  "truong",
  "phan",
];

const INDIA_NAMES = [
  "patel",
  "kumar",
  "singh",
  "sharma",
  "gupta",
  "bindra",
  "ravindra",
  "srinivas",
  "kuriakose",
  "reddy",
  "nair",
];

const ASIA_NAMES = [
  "kim",
  "lee",
  "park",
  "wang",
  "chen",
  "zhang",
  "huang",
  "tanaka",
  "sato",
  "yamamoto",
  "liu",
];

function getCategory(name: string): Category {
  const lower = name.toLowerCase();

  if (VN_NAMES.some((x) => lower.includes(x))) {
    return "VN";
  }

  if (INDIA_NAMES.some((x) => lower.includes(x))) {
    return "India";
  }

  if (ASIA_NAMES.some((x) => lower.includes(x))) {
    return "Asia";
  }

  return "Europe";
}

export default function Home() {
  const [details, setDetails] = useState<Guest[]>([]);

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
      type: "array",
    });

    const sheet =
      workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json<any[]>(
      sheet,
      {
        header: 1,
      }
    );

    const guestList: Guest[] = [];

    rows.forEach((row: any[]) => {
      const guestName = String(row[2] || "").trim();
      const pax = Number(row[8]);

      if (
        !guestName ||
        guestName === "Tên khách" ||
        isNaN(pax)
      ) {
        return;
      }

      guestList.push({
        guest: guestName,
        pax,
        category: getCategory(guestName),
      });
    });

    setDetails(guestList);
  };

  const stats = details.reduce(
    (acc, item) => {
      acc.total += item.pax;

      if (item.category === "VN") {
        acc.vn += item.pax;
      } else if (item.category === "Asia") {
        acc.asia += item.pax;
      } else if (item.category === "India") {
        acc.india += item.pax;
      } else {
        acc.europe += item.pax;
      }

      return acc;
    },
    {
      total: 0,
      europe: 0,
      asia: 0,
      vn: 0,
      india: 0,
    }
  );

  const today = new Date();

  const report =
    `Sáng ${today.getDate()}/${today.getMonth() + 1} có ${stats.total} khách: ` +
    `${stats.europe} Âu, ${stats.asia} Á, ${stats.vn} VN, ${stats.india} Ấn`;

  const copyReport = async () => {
    await navigator.clipboard.writeText(report);
    alert("Đã copy báo cáo");
  };

  const updateGuest = (
    index: number,
    field: keyof Guest,
    value: any
  ) => {
    const newData = [...details];

    newData[index] = {
      ...newData[index],
      [field]: value,
    };

    setDetails(newData);
  };

  const addGuest = () => {
    setDetails([
      ...details,
      {
        guest: "",
        pax: 1,
        category: "Europe",
      },
    ]);
  };

  const deleteGuest = (index: number) => {
    setDetails(
      details.filter((_, i) => i !== index)
    );
  };
  return (
  <main className="min-h-screen bg-white p-8">
    <div className="max-w-7xl mx-auto">

      {/* HEADER */}
      <div className="mb-10">

        <h1 className="text-6xl font-black text-black">
          Breakfast Counter
        </h1>

        <p className="text-xl text-black mt-3 font-medium">
          Upload danh sách khách và chỉnh sửa trực tiếp
        </p>

      </div>

      {/* UPLOAD */}

      <div
        className="
          bg-white
          border-2
          border-sky-600
          rounded-3xl
          shadow-lg
          p-8
          mb-8
        "
      >

        <div className="text-2xl font-black text-black mb-4">
          Upload Excel
        </div>

        <input
          type="file"
          accept=".xls,.xlsx"
          onChange={handleFile}
          className="
            w-full
            border-2
            border-dashed
            border-sky-500
            rounded-2xl
            p-8
            cursor-pointer
            text-black
            font-semibold
          "
        />

      </div>

      {details.length > 0 && (
        <>

          {/* REPORT */}

          <div
            className="
              bg-blue-900
              text-white
              rounded-3xl
              shadow-xl
              p-10
              mb-8
            "
          >

            <div className="uppercase tracking-widest text-sm opacity-80">
              Breakfast Report
            </div>

            <div className="text-5xl font-black mt-4 leading-relaxed">
              {report}
            </div>

            <button
              onClick={copyReport}
              className="
                mt-6
                bg-white
                text-blue-900
                px-6
                py-3
                rounded-xl
                font-black
                hover:scale-105
                transition
              "
            >
              📋 Copy Report
            </button>

          </div>

          {/* KPI */}

          <div className="grid md:grid-cols-5 gap-6 mb-8">

            <div
              className="
                bg-white
                border-2
                border-slate-300
                rounded-3xl
                p-6
                shadow-md
              "
            >
              <div className="text-black font-bold">
                Tổng khách
              </div>

              <div className="text-6xl font-black text-black mt-3">
                {stats.total}
              </div>
            </div>

            <div
              className="
                bg-white
                border-2
                border-slate-300
                rounded-3xl
                p-6
                shadow-md
              "
            >
              <div className="text-black font-bold">
                Âu
              </div>

              <div className="text-6xl font-black text-black mt-3">
                {stats.europe}
              </div>
            </div>

            <div
              className="
                bg-white
                border-2
                border-slate-300
                rounded-3xl
                p-6
                shadow-md
              "
            >
              <div className="text-black font-bold">
                Á
              </div>

              <div className="text-6xl font-black text-black mt-3">
                {stats.asia}
              </div>
            </div>

            <div
              className="
                bg-white
                border-2
                border-slate-300
                rounded-3xl
                p-6
                shadow-md
              "
            >
              <div className="text-black font-bold">
                Việt Nam
              </div>

              <div className="text-6xl font-black text-black mt-3">
                {stats.vn}
              </div>
            </div>

            <div
              className="
                bg-white
                border-2
                border-slate-300
                rounded-3xl
                p-6
                shadow-md
              "
            >
              <div className="text-black font-bold">
                Ấn Độ
              </div>

              <div className="text-6xl font-black text-black mt-3">
                {stats.india}
              </div>
            </div>

          </div>

          {/* ACTIONS */}

          <div className="mb-6 flex gap-4">

            <button
              onClick={addGuest}
              className="
                bg-green-600
                text-white
                px-5
                py-3
                rounded-xl
                font-black
              "
            >
              ➕ Add Guest
            </button>

          </div>
          {/* TABLE */}

          <div
            className="
              bg-white
              border-2
              border-slate-300
              rounded-3xl
              shadow-lg
              overflow-hidden
            "
          >

            <div className="p-6 border-b border-slate-300">

              <h2 className="text-3xl font-black text-black">
                Guest Details
              </h2>

            </div>

            <div className="overflow-auto max-h-[700px]">

              <table className="w-full">

                <thead className="bg-blue-900 text-white sticky top-0">

                  <tr>

                    <th className="p-4 text-left font-black">
                      Guest Name
                    </th>

                    <th className="p-4 text-left font-black">
                      Pax
                    </th>

                    <th className="p-4 text-left font-black">
                      Category
                    </th>

                    <th className="p-4 text-left font-black">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {details.map((item, index) => (
                    <tr
                      key={index}
                      className="
                        border-b
                        odd:bg-white
                        even:bg-slate-50
                        hover:bg-sky-50
                      "
                    >

                      {/* GUEST */}

                      <td className="p-4">

                        <input
                          value={item.guest}
                          onChange={(e) =>
                            updateGuest(
                              index,
                              "guest",
                              e.target.value
                            )
                          }
                          className="
                            w-full
                            border-2
                            border-slate-500
                            rounded-lg
                            px-3
                            py-2
                            text-black
                            font-semibold
                          "
                        />

                      </td>

                      {/* PAX */}

                      <td className="p-4">

                        <input
                          type="number"
                          min={0}
                          value={item.pax}
                          onChange={(e) =>
                            updateGuest(
                              index,
                              "pax",
                              Number(e.target.value)
                            )
                          }
                          className="
                            w-24
                            border-2
                            border-slate-500
                            rounded-lg
                            px-3
                            py-2
                            text-black
                            font-semibold
                          "
                        />

                      </td>

                      {/* CATEGORY */}

                      <td className="p-4">

                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateGuest(
                              index,
                              "category",
                              e.target.value as Category
                            )
                          }
                          className="
                            border-2
                            border-slate-500
                            rounded-lg
                            px-3
                            py-2
                            text-black
                            font-semibold
                          "
                        >

                          <option value="Europe">
                            Europe
                          </option>

                          <option value="Asia">
                            Asia
                          </option>

                          <option value="VN">
                            VN
                          </option>

                          <option value="India">
                            India
                          </option>

                        </select>

                      </td>

                      {/* DELETE */}

                      <td className="p-4">

                        <button
                          onClick={() =>
                            deleteGuest(index)
                          }
                          className="
                            text-red-600
                            text-2xl
                            font-black
                          "
                        >
                          🗑️
                        </button>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          </div>

        </>
      )}

    </div>
  </main>
);
}