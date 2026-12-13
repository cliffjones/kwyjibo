import { hideActivity } from '../../history/helpers/hide-activity';

describe('hideActivity', () => {
  it('removes all activity segments', () => {
    const navigate = vi.fn();

    hideActivity('/science/a/math/a', navigate);

    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/math' });
  });
});
