"use client";

import { useState, useEffect } from "react";
import { Shield, Clock, Mail, Phone, MapPin } from "lucide-react";
import { PrivacyHeader } from "./PrivacyHeader";
import { TableOfContents } from "./TableOfContents";
import { PrivacyCookieNotice } from "./PrivacyCookieNotice";
import { BackToTop } from "./BackToTop";

const sections = [
  { id: "du-lieu-thu-thap", title: "1. Dữ liệu được thu thập" },
  { id: "muc-dich-su-dung", title: "2. Mục đích sử dụng" },
  { id: "chia-se-du-lieu", title: "3. Chia sẻ dữ liệu" },
  { id: "quyen-truy-cap-thiet-bi", title: "4. Quyền truy cập thiết bị" },
  { id: "bao-mat-luu-tru", title: "5. Bảo mật và lưu trữ" },
  { id: "quyen-nguoi-dung", title: "6. Quyền của người dùng" },
  { id: "lien-he", title: "7. Liên hệ" },
];

export default function PrivacyContent() {
  const [activeId, setActiveId] = useState(sections[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-700">
      <PrivacyHeader
        onMenuClick={() => setMobileMenuOpen((o) => !o)}
        isMenuOpen={mobileMenuOpen}
      />

      <main className="pt-16">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                <Shield className="mr-2 h-4 w-4" />
                Quyền riêng tư & Bảo mật
              </div>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Chính sách quyền riêng tư
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-600">
                HEYROOM cam kết bảo vệ quyền riêng tư và dữ liệu cá nhân của người dùng khi sử
                dụng ứng dụng.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm text-slate-500">
                <Clock className="h-4 w-4" />
                Ngày hiệu lực:01/08/2025
              </p>
            </div>
          </div>
        </section>

        {/* Two column layout */}
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left sidebar TOC */}
            <aside className="lg:col-span-3">
              <div className="lg:sticky lg:top-24">
                <TableOfContents
                  sections={sections}
                  activeId={activeId}
                  isMobileOpen={tocOpen}
                  onToggle={() => setTocOpen((o) => !o)}
                  onSelect={() => setTocOpen(false)}
                />
              </div>
            </aside>

            {/* Main content */}
            <article className="lg:col-span-9">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
                <Section id="du-lieu-thu-thap" title="1. Dữ liệu được thu thập">
                  <p>
                    HEYROOM có thể thu thập các thông tin cần thiết để cung cấp dịch vụ, bao
                    gồm:
                  </p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    <li>Họ tên, số điện thoại, email và thông tin tài khoản;</li>
                    <li>Thông tin cư trú, hợp đồng thuê và người ở cùng;</li>
                    <li>Thông tin hóa đơn, thanh toán và lịch sử giao dịch;</li>
                    <li>Nội dung báo cáo sự cố, hình ảnh đính kèm và đánh giá xử lý;</li>
                    <li>Thông tin thiết bị, phiên bản ứng dụng và lịch sử sử dụng.</li>
                  </ul>
                </Section>

                <Section id="muc-dich-su-dung" title="2. Mục đích sử dụng">
                  <p>Dữ liệu được sử dụng để:</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    <li>Quản lý tài khoản và hồ sơ cư dân;</li>
                    <li>Cung cấp thông tin hóa đơn và hỗ trợ thanh toán;</li>
                    <li>Tiếp nhận, phân công và theo dõi xử lý sự cố;</li>
                    <li>Gửi thông báo từ ban quản lý;</li>
                    <li>Cải thiện chất lượng, hiệu năng và độ an toàn của ứng dụng;</li>
                    <li>Thực hiện các nghĩa vụ theo quy định pháp luật.</li>
                  </ul>
                </Section>

                <Section id="chia-se-du-lieu" title="3. Chia sẻ dữ liệu">
                  <p>HEYROOM chỉ chia sẻ dữ liệu trong phạm vi cần thiết với:</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    <li>Ban quản lý, chủ nhà hoặc nhân sự có thẩm quyền;</li>
                    <li>Đơn vị thanh toán, lưu trữ, gửi thông báo hoặc hỗ trợ kỹ thuật;</li>
                    <li>Cơ quan nhà nước có thẩm quyền khi có yêu cầu hợp pháp.</li>
                  </ul>
                  <p className="mt-4 rounded-xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
                    HEYROOM không bán dữ liệu cá nhân của người dùng cho bên thứ ba.
                  </p>
                </Section>

                <Section id="quyen-truy-cap-thiet-bi" title="4. Quyền truy cập thiết bị">
                  <p>
                    Ứng dụng có thể yêu cầu quyền truy cập camera, thư viện ảnh, tệp hoặc thông
                    báo để phục vụ các chức năng như tải giấy tờ, gửi hình ảnh sự cố và nhận
                    thông báo.
                  </p>
                  <p className="mt-4">
                    Người dùng có thể thay đổi các quyền này trong phần cài đặt thiết bị.
                  </p>
                </Section>

                <Section id="bao-mat-luu-tru" title="5. Bảo mật và lưu trữ">
                  <p>
                    HEYROOM áp dụng các biện pháp phù hợp để bảo vệ dữ liệu khỏi truy cập, sử
                    dụng hoặc tiết lộ trái phép. Dữ liệu chỉ được lưu trong thời gian cần thiết
                    để cung cấp dịch vụ, thực hiện hợp đồng hoặc đáp ứng yêu cầu pháp luật.
                  </p>
                </Section>

                <Section id="quyen-nguoi-dung" title="6. Quyền của người dùng">
                  <p>Người dùng có thể yêu cầu:</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5" role="list">
                    <li>Xem hoặc cập nhật thông tin cá nhân;</li>
                    <li>Chỉnh sửa dữ liệu chưa chính xác;</li>
                    <li>Rút lại sự đồng ý;</li>
                    <li>Yêu cầu hạn chế hoặc xóa dữ liệu trong phạm vi pháp luật cho phép;</li>
                    <li>Khiếu nại về việc xử lý dữ liệu cá nhân.</li>
                  </ul>
                </Section>

                <Section id="lien-he" title="7. Liên hệ" last>
                  <p>Mọi yêu cầu liên quan đến quyền riêng tư vui lòng liên hệ:</p>
                  <ul className="mt-4 space-y-3" role="list">
                    <li>
                      <a
                        href="mailto:[Email liên hệ]"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <Mail className="h-4 w-4" />
                        Email: info@heyroom.vn
                      </a>
                    </li>
                    <li>
                      <a
                        href="tel:[Số điện thoại]"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <Phone className="h-4 w-4" />
                        Số điện thoại: 0931610338
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://maps.google.com/?q=[Địa chỉ]"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-800 hover:underline"
                      >
                        <MapPin className="h-4 w-4" />
                        Địa chỉ: 17 Đường 7, phường Linh Xuân Thành phố Hồ Chí Minh
                      </a>
                    </li>
                    <li className="inline-flex items-center gap-2 text-slate-700">
                      <span className="h-4 w-4" />
                      Đơn vị vận hành: Công ty TNHH BK Homes
                    </li>
                  </ul>
                </Section>

                <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 px-8 py-6 text-center">
                  <p className="text-base text-slate-600">
                    Việc tiếp tục sử dụng HEYROOM đồng nghĩa với việc người dùng đã đọc và đồng
                    ý với Chính sách quyền riêng tư này.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>

      <PrivacyCookieNotice />
      <BackToTop />
    </div>
  );
}

interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  last?: boolean;
}

function Section({ id, title, children, last }: SectionProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 ${last ? "" : "mb-10 border-b border-slate-100 pb-10"}`}
    >
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-slate-600">{children}</div>
    </section>
  );
}
