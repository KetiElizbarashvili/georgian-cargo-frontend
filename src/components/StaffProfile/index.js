import { useRequest } from "hooks";
import { useContext, useEffect, useRef, useState } from "react";
import getStaff from "requests/getStaff";
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Popover from 'react-bootstrap/Popover';
import moment from "moment";
import { Modal } from "react-bootstrap";
import { toast } from "react-toastify";
import updatePassword from "requests/updatePassword";
import { AuthContext } from "context";
import { useCookies } from "react-cookie";
import { Link } from "react-router-dom/cjs/react-router-dom.min";
import BookNotesModal from "components/BookNotesModal";

const toastOptions = {
    position: toast.POSITION.TOP_RIGHT,
    autoClose: 5000,
    closeOnClick: true,
    pauseOnHover: true,
};

const hasNewMention = () => {
    const mentioned = JSON.parse(localStorage.getItem("last_mentioned_id"))?.last_mentioned_id;
    const viewed = JSON.parse(localStorage.getItem("last_viewed_mention"))?.last_viewed_mention;
    return mentioned !== undefined && (viewed === undefined || mentioned !== viewed);
};

const StaffProfile = () => {
    const [, , removeCookie] = useCookies(['last_viewed_mention']);
    const [updatePasswordReq] = useRequest(updatePassword, false, "password-form-errors");
    const [getStaffReq] = useRequest(getStaff);
    const [data, setData] = useState(null);
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [activeNotes, setActiveNotes] = useState(null);
    const [activeTab, setActiveTab] = useState("profile");
    const [mentionsFilter, setMentionsFilter] = useState({ start: 0 });
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordUpdating, setPasswordUpdating] = useState(false);
    const [passForm, setPassForm] = useState({ current_password: "", password: "", confirm_password: "" });
    const [passError, setPassError] = useState("");
    const { auth } = useContext(AuthContext);

    const handleGetStaff = () => {
        getStaffReq(mentionsFilter).then(response => setData(response.data));
    };

    useEffect(() => { handleGetStaff(); }, [mentionsFilter.start]);

    const markMentionsViewed = () => {
        if (!data?.mentions?.[0]) return;
        localStorage.setItem("last_viewed_mention",
            JSON.stringify({ last_viewed_mention: data.mentions[0].id, expires: moment().add(1, "days").toDate() })
        );
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (tab === "mentions") markMentionsViewed();
    };

    const openNotesModal = (book) => {
        setActiveNotes(book);
        setShowNotesModal(true);
    };

    // data.staff = array of all staff suggestions (for @mentions), NOT the current user
    const staffList = Array.isArray(data?.staff) ? data.staff : [];
    const uniqueStaff = [...new Map(staffList.map(item => [item.id, item])).values()];

    // Current user's own info comes from AuthContext (set at login)
    const me = auth.staff;

    const updatePasswordHandle = () => {
        setPassError("");
        if (!passForm.password || passForm.password !== passForm.confirm_password) {
            setPassError("New passwords do not match.");
            return;
        }
        setPasswordUpdating(true);
        updatePasswordReq({ ...passForm, token: auth.accessToken })
            .then((response) => {
                if (response.data.error === true) {
                    setPassError(response.data.message + ". Make sure your current password is correct.");
                } else {
                    setShowChangePassword(false);
                    setPassForm({ current_password: "", password: "", confirm_password: "" });
                    toast.success("Password updated!", toastOptions);
                }
            })
            .catch(() => setPassError("Something went wrong. Try again."))
            .finally(() => setPasswordUpdating(false));
    };

    const isNewMention = hasNewMention();
    const p = auth.staff?.privileges || [];
    const isAdmin = auth.accountType === "ADMIN";
    const isSubAdmin = p.includes("SUB_ADMIN");
    const roleLabel = isAdmin ? "Administrator" : isSubAdmin ? "Sub-admin" : "Staff";
    const initial = (auth.staff?.username?.[0] || "?").toUpperCase();

    return (
        <div>
            <div className="gc-admin-page-header">
                <div className="gc-admin-page-header__info">
                    <h1 className="gc-admin-page-header__title">Profile</h1>
                    <p className="gc-admin-page-header__desc">Your account and mentions</p>
                </div>
            </div>

            <div className="sp-layout">
                {/* ── Left: profile card ─────────────────────────── */}
                <aside className="sp-sidebar">
                    <div className="sp-avatar-card">
                        <div className="sp-avatar">{initial}</div>
                        <div className="sp-avatar-card__name">{me?.username}</div>
                        <span className="sp-role-badge">{roleLabel}</span>
                        {me?.created_at && (
                            <OverlayTrigger
                                placement="top"
                                trigger={["focus", "hover"]}
                                overlay={(
                                    <Popover>
                                        <Popover.Content>
                                            {moment(me.created_at).format("D MMMM YYYY, HH:mm")}
                                        </Popover.Content>
                                    </Popover>
                                )}
                            >
                                <p className="sp-avatar-card__since">
                                    <i className="bi bi-clock me-1" aria-hidden="true"></i>
                                    Member {moment(me.created_at).fromNow()}
                                </p>
                            </OverlayTrigger>
                        )}
                        <button
                            type="button"
                            className="sp-change-pass-btn"
                            onClick={() => setShowChangePassword(true)}
                        >
                            <i className="bi bi-key me-2" aria-hidden="true"></i>
                            Change password
                        </button>
                    </div>

                    <nav className="sp-tab-nav" aria-label="Profile tabs">
                        <button
                            type="button"
                            className={"sp-tab-nav__item" + (activeTab === "profile" ? " sp-tab-nav__item--active" : "")}
                            onClick={() => handleTabChange("profile")}
                        >
                            <i className="bi bi-person" aria-hidden="true"></i>
                            Profile
                        </button>
                        <button
                            type="button"
                            className={"sp-tab-nav__item" + (activeTab === "mentions" ? " sp-tab-nav__item--active" : "")}
                            onClick={() => handleTabChange("mentions")}
                        >
                            <i className="bi bi-at" aria-hidden="true"></i>
                            Mentions
                            {isNewMention && <span className="sp-badge-dot" aria-label="New"></span>}
                        </button>
                    </nav>
                </aside>

                {/* ── Right: tab content ────────────────────────── */}
                <div className="sp-content">

                    {activeTab === "profile" && (
                        <div className="gc-admin-card">
                            <div className="gc-admin-card__header">Account info</div>
                            <div className="gc-admin-card__body pt-0">
                            <div className="sp-info-list">
                                <div className="sp-info-row">
                                    <span className="sp-info-row__label">Username</span>
                                    <span className="sp-info-row__value">{me?.username || "—"}</span>
                                </div>
                                <div className="sp-info-row">
                                    <span className="sp-info-row__label">Role</span>
                                    <span className="sp-info-row__value">{roleLabel}</span>
                                </div>
                                {me?.created_at && (
                                    <div className="sp-info-row">
                                        <span className="sp-info-row__label">Registered</span>
                                        <span className="sp-info-row__value">
                                            {moment(me.created_at).format("D MMM YYYY")}
                                        </span>
                                    </div>
                                )}
                                {me?.id && (
                                    <div className="sp-info-row">
                                        <span className="sp-info-row__label">Staff ID</span>
                                        <span className="sp-info-row__value" style={{ fontFamily: "monospace", color: "#64748b" }}>
                                            #{me.id}
                                        </span>
                                    </div>
                                )}
                                {p.length > 0 && (
                                    <div className="sp-info-row sp-info-row--wrap">
                                        <span className="sp-info-row__label">Privileges</span>
                                        <span className="sp-info-row__value sp-priv-list">
                                            {p.map((priv) => (
                                                <span key={priv} className="sp-priv-tag">{priv.replace(/_/g, " ")}</span>
                                            ))}
                                        </span>
                                    </div>
                                )}
                            </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "mentions" && (
                        <div>
                            {!data && (
                                <div className="sp-empty">
                                    <div className="sp-empty__spinner"></div>
                                    <p>Loading mentions…</p>
                                </div>
                            )}

                            {data && data.mentions?.length === 0 && (
                                <div className="sp-empty">
                                    <i className="bi bi-chat-dots sp-empty__icon" aria-hidden="true"></i>
                                    <p>No mentions yet</p>
                                </div>
                            )}

                            {data?.mentions?.map((me, i) => {
                                const meData = JSON.parse(me.data);
                                const isCargo = meData.type === "cargo";
                                return (
                                    <div key={i} className="sp-mention-card">
                                        <div className="sp-mention-card__meta">
                                            <span className="sp-mention-card__author">
                                                <Link to={`/manage/agent/${me.staff_id}`}>{me.username}</Link>
                                            </span>
                                            <span className="sp-mention-card__time">
                                                {moment(me.created_at).format("D MMM YYYY · HH:mm")}
                                            </span>
                                            <button
                                                type="button"
                                                className={"sp-mention-ref " + (isCargo ? "sp-mention-ref--cargo" : "sp-mention-ref--booking")}
                                                onClick={() => openNotesModal({
                                                    staff: uniqueStaff,
                                                    ...(isCargo
                                                        ? { tracking: meData.id, notes: data.web_notes?.filter(x => x.tracking === meData.id) }
                                                        : { booking: meData.id, notes: data.book_notes?.filter(x => x.book_id === meData.id) }
                                                    )
                                                })}
                                            >
                                                <i className={"bi " + (isCargo ? "bi-box-seam" : "bi-calendar-check") + " me-1"} aria-hidden="true"></i>
                                                {meData.id}
                                            </button>
                                        </div>
                                        <p
                                            className="sp-mention-card__body"
                                            dangerouslySetInnerHTML={{
                                                __html: me.body.replace(/@\[([^\]]+)\]\((\d+)\)/g,
                                                    (_, username) => `<span class='sp-mention-tag'>@${username}</span>`
                                                )
                                            }}
                                        />
                                    </div>
                                );
                            })}

                            {data?.mentions?.length > 0 && (
                                <div className="sp-pagination">
                                    <button
                                        type="button"
                                        className="sp-pagination__btn"
                                        disabled={mentionsFilter.start === 0}
                                        onClick={() => setMentionsFilter(f => ({ ...f, start: Math.max(0, f.start - 10) }))}
                                    >
                                        <i className="bi bi-chevron-left" aria-hidden="true"></i>
                                        Prev
                                    </button>
                                    <span className="sp-pagination__info">Page {Math.floor(mentionsFilter.start / 10) + 1}</span>
                                    <button
                                        type="button"
                                        className="sp-pagination__btn"
                                        disabled={data.mentions.length < 10}
                                        onClick={() => setMentionsFilter(f => ({ ...f, start: f.start + 10 }))}
                                    >
                                        Next
                                        <i className="bi bi-chevron-right" aria-hidden="true"></i>
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Change Password Modal */}
            <Modal size="sm" onHide={() => setShowChangePassword(false)} show={showChangePassword} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Change password</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {passError && (
                        <div className="alert alert-danger py-2 px-3 mb-3" style={{ fontSize: "0.85rem" }}>{passError}</div>
                    )}
                    <div className="form-group mb-3">
                        <label className="form-label">Current password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={passForm.current_password}
                            onChange={e => setPassForm(f => ({ ...f, current_password: e.target.value }))}
                        />
                    </div>
                    <div className="form-group mb-3">
                        <label className="form-label">New password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={passForm.password}
                            onChange={e => setPassForm(f => ({ ...f, password: e.target.value }))}
                        />
                    </div>
                    <div className="form-group mb-3">
                        <label className="form-label">Confirm new password</label>
                        <input
                            type="password"
                            className="form-control"
                            value={passForm.confirm_password}
                            onChange={e => setPassForm(f => ({ ...f, confirm_password: e.target.value }))}
                        />
                    </div>
                    <div className="d-flex justify-content-end gap-2">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowChangePassword(false)}>
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            disabled={passwordUpdating}
                            onClick={updatePasswordHandle}
                        >
                            {passwordUpdating ? "Saving…" : "Save changes"}
                        </button>
                    </div>
                </Modal.Body>
            </Modal>

            {activeNotes && (
                <BookNotesModal
                    activeNotes={activeNotes}
                    closeNotesModalModal={() => setShowNotesModal(false)}
                    showNotesModal={showNotesModal}
                    openNotesModalModal={openNotesModal}
                    auth={auth}
                    setActiveNotes={setActiveNotes}
                    books={null}
                    setBooks={null}
                    cargos={null}
                    setCargos={null}
                    canAddNote={true}
                />
            )}
        </div>
    );
};

export default StaffProfile;
