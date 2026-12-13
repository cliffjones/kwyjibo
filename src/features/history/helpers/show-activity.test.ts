import { showActivity } from '../../history/helpers/show-activity';

describe('showActivity', () => {
  it('replaces other section segments with the activity section', () => {
    const navigate = vi.fn();

    showActivity('/science/h/m:abc/math/a', navigate);

    expect(navigate).toHaveBeenCalledWith({ pathname: '/science/math/a' });
  });
});
