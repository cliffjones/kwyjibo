import type { TaskItem } from '../../types';
import { Card } from '../../ui/card';
import { Content } from '../../ui/content';
import { Table } from '../../ui/table';
import { getSecondaryContent } from './helpers/get-secondary-content';

export const TaskTable = ({ items }: { items: TaskItem[] }) => {
  const topic = items[0]?.topic;
  const hasSecondaryContent = items.some((item) => getSecondaryContent(item));

  return (
    <Card leftToolbar={topic ? <div className="task-topic">{topic}</div> : undefined}>
      <Table>
        <tbody>
          {items.map((item) => {
            const secondaryContent = getSecondaryContent(item);
            return (
              <tr key={item.id}>
                <td>
                  <Content text={item.task} />
                </td>
                {hasSecondaryContent ? <td>{secondaryContent ? <Content text={secondaryContent} /> : null}</td> : null}
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
};
