import { currency_symbols } from "utils/Currency";
import { percentageTwoNumber } from "utils/functions";
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Popover from 'react-bootstrap/Popover';

function SummaryStatisticsBlock({ data, loading, title, icon, isIconCurrency }) {
    const isUp = data.current_month >= data.previous_month;
    const pct = isFinite(percentageTwoNumber(data.current_month, data.previous_month))
        ? percentageTwoNumber(data.current_month, data.previous_month)
        : 100;

    const fmt = (val) => isIconCurrency
        ? Intl.NumberFormat('en', { style: 'currency', currency: data.invoice_currency_code, maximumFractionDigits: 0 }).format(val)
        : Intl.NumberFormat('en').format(val);

    return (
        <div className="col-6 col-sm-4 col-xl-2 mb-3">
            <div className="ssb-card">
                <div className="ssb-card__accent" style={{ background: isUp ? '#22c55e' : '#ef4444' }} />
                <div className="ssb-card__body">
                    <div className="ssb-card__top">
                        <div className="ssb-card__icon-wrap">
                            {isIconCurrency && !icon
                                ? <span className="ssb-card__icon">{currency_symbols(data.invoice_currency_code)}</span>
                                : <i className={"bi " + icon + " ssb-card__icon"} aria-hidden="true"></i>
                            }
                        </div>
                        <OverlayTrigger
                            placement="auto"
                            trigger={["focus", "hover"]}
                            overlay={(
                                <Popover>
                                    <Popover.Title>Period breakdown</Popover.Title>
                                    <Popover.Content>
                                        <div className="ssb-popover">
                                            <div className="ssb-popover__row">
                                                <span>Current</span>
                                                <strong>{fmt(data.current_month)}</strong>
                                            </div>
                                            <div className="ssb-popover__row">
                                                <span>Previous</span>
                                                <strong>{fmt(data.previous_month)}</strong>
                                            </div>
                                        </div>
                                    </Popover.Content>
                                </Popover>
                            )}
                        >
                            <button type="button" className="ssb-card__info" aria-label="Details">
                                <i className="bi bi-info-circle" aria-hidden="true"></i>
                            </button>
                        </OverlayTrigger>
                    </div>

                    <div className="ssb-card__label">{title}</div>

                    {loading ? (
                        <div className="ssb-card__skeleton" />
                    ) : (
                        <div className="ssb-card__value">{fmt(data.total)}</div>
                    )}

                    <div className={"ssb-card__trend " + (isUp ? "ssb-card__trend--up" : "ssb-card__trend--down")}>
                        <i className={"bi " + (isUp ? "bi-arrow-up-right" : "bi-arrow-down-right")} aria-hidden="true"></i>
                        <span className="ssb-card__trend-pct">{Math.abs(pct)}%</span>
                        <span className="ssb-card__trend-label">vs prev period</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SummaryStatisticsBlock;
