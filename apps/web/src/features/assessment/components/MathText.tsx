import { Fragment } from 'react';

const FRACTION = /(\d+\/\d+)/;

/** Hiển thị văn bản toán, vẽ "3/4" thành phân số có gạch ngang như trong sách giáo khoa. */
export function MathText({ text }: { text: string }) {
  return (
    <>
      {text.split(FRACTION).map((part, index) => {
        if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>;
        const [numerator, denominator] = part.split('/');
        return (
          <Fragment key={index}>
            <span className="sr-only">{`${numerator} phần ${denominator}`}</span>
            <span
              aria-hidden="true"
              className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.9em] leading-none"
            >
              <span className="px-1 pb-0.5">{numerator}</span>
              <span className="border-t-2 border-current px-1 pt-0.5">{denominator}</span>
            </span>
          </Fragment>
        );
      })}
    </>
  );
}
